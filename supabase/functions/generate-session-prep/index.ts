import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { checkRateLimit, ipPrefixFromRequest } from '../_shared/rate-limit.ts';
import { verifyJwt } from "../_shared/auth.ts";
import { requireAiConsent } from "../_shared/ai-consent.ts";
import { BRIEF_LANGUAGE_SCOPE, BRIEF_SYSTEM_PROMPT, buildFallbackBrief, checkSends, exercisesToSend, findHardToSay, type BriefDataset } from "./brief.ts";
import { buildWeek, checkInWords, exerciseWords, feelingsOf, safeTimeZone, summaryStart } from "./week.ts";
import { privateClientDetails } from "../_shared/client-private-details.ts";
import { buildLanguageInstruction, knownLanguage } from "../_shared/language-names.ts";
import { voiceInLanguage } from "../_shared/email-voice.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const LABELS: Record<string, string> = {
  calm_my_body: 'Reduce physical symptoms of stress and feel calmer',
  calm_body: 'Calm the body and reduce stress symptoms',
  make_sense: 'Make sense of thoughts and emotions',
  be_heard: 'Feel heard and understood',
  self_worth: 'Build self-worth and self-compassion',
  evening_ritual: 'Evening reflection routine',
  in_person: 'In person',
  online: 'Online',
  both: 'Online and in person',
  moderately_severe: 'Moderately severe',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function human(value: unknown): string {
  if (value === null || value === undefined) return '';
  const raw = String(value).trim();
  if (!raw) return '';
  const key = raw.toLowerCase();
  if (LABELS[key]) return LABELS[key];
  return raw
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function humanList(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  return values.map(human).filter(Boolean);
}

function compactText(value: unknown, max = 280): string {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) return '';
  return text.length > max ? `${text.slice(0, max).trim()}…` : text;
}

function dateIn(value: string | null | undefined, timeZone: string, locale: string): string {
  if (!value) return 'Unknown date';
  // A plain date has no time zone; a moment in time is shown on the client's own day.
  const zone = value.length <= 10 ? 'UTC' : timeZone;
  return new Date(value).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: zone }).replace(',', '');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY')!;
    if (!lovableApiKey) return json({ error: 'AI is not configured' }, 500);

    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) return json({ error: 'Unauthorized' }, 401);
    const token = authHeader.replace('Bearer ', '');

    const userClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false },
    });
    const { data: userData, error: userError } = await verifyJwt(req.headers.get('Authorization'));
    if (userError || !userData?.user?.id) return json({ error: 'Unauthorized' }, 401);
    const therapistId = userData.user.id;

    const ip = ipPrefixFromRequest(req);
    const rlUser = await checkRateLimit(`generate-session-prep:user:${therapistId}`, 10, 60);
    const rlIp = await checkRateLimit(`generate-session-prep:ip:${ip}`, 40, 60);
    if (!rlUser.allowed || !rlIp.allowed) {
      return json({ error: 'Too many requests.' }, 429);
    }

    const body = await req.json().catch(() => ({}));
    const clientId = typeof body.clientId === 'string' ? body.clientId.trim() : '';
    const language = knownLanguage(body.language) ?? 'en';
    const locale = language === 'en' ? 'en-GB' : language;
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!clientId || !UUID_RE.test(clientId)) {
      return json({ error: 'Valid client ID required' }, 400);
    }

    const supabase = createClient(supabaseUrl, serviceKey);

    // Look up by client_user_id first, then external_client_id — using
    // separate .eq() calls avoids interpolating user input into a
    // PostgREST .or() filter string.
    let { data: relationship } = await supabase
      .from('therapist_clients')
      .select('id, settings, client_user_id, external_client_id, connected_at')
      .eq('therapist_user_id', therapistId)
      .eq('client_user_id', clientId)
      .eq('status', 'active')
      .maybeSingle();

    if (!relationship) {
      const { data: extRel } = await supabase
        .from('therapist_clients')
        .select('id, settings, client_user_id, external_client_id, connected_at')
        .eq('therapist_user_id', therapistId)
        .eq('external_client_id', clientId)
        .eq('status', 'active')
        .maybeSingle();
      relationship = extRel;
    }

    if (!relationship) return json({ error: 'Access denied' }, 403);

    const isExternal = !!relationship.external_client_id;
    const effectiveClientId = isExternal ? relationship.external_client_id : relationship.client_user_id;

    // External clients aren't Theralink users and have no consent row to
    // check. Internal clients must have AI therapist-sharing turned on —
    // same scope generate-pre-session-digest and generate-therapist-summary
    // already gate on.
    if (!isExternal) {
      const consentDenied = await requireAiConsent(supabase, effectiveClientId, "therapist_sharing", corsHeaders);
      if (consentDenied) return consentDenied;
    }

    // Check-ins and exercises carry the client's own shared mark, cleared when
    // they leave a therapist, so ones from before connecting are here only when
    // the client chose to share them, the same as the Shared tab. Reflections,
    // captured writing and check-ups are not cleared, so they start at the connection.
    const ninetyDaysAgo = Date.now() - 90 * 24 * 60 * 60 * 1000;
    const connectedAt = relationship?.connected_at ? Date.parse(relationship.connected_at) : NaN;
    const since = new Date(ninetyDaysAgo).toISOString();
    const sinceConnected = new Date(Number.isFinite(connectedAt) ? Math.max(ninetyDaysAgo, connectedAt) : ninetyDaysAgo).toISOString();

    let profile: any = null;
    let checkIns: any[] = [];
    let reflections: any[] = [];
    let moments: any[] = [];
    let tools: any[] = [];
    let assessments: any[] = [];
    let riskFlags: any[] = [];
    let safeguarding: any[] = [];

    const [assignmentsRes, notesRes, sessionsRes, agendaRes, planRes, goalsRes] = await Promise.all([
      supabase.from('therapist_assignments').select('title, status, assignment_type, instructions, due_date, created_at, completed_at, client_notes').eq('therapist_id', therapistId).eq('client_id', effectiveClientId).order('created_at', { ascending: false }).limit(30),
      supabase.from('therapist_session_notes' as any).select('note_type, session_date, content, note_content, key_themes, action_items, next_session_focus, created_at').eq('therapist_id', therapistId).eq('client_id', effectiveClientId).order('session_date', { ascending: false }).limit(8),
      supabase.from('therapist_client_video_sessions' as any).select('scheduled_for, status, notes').eq('therapist_client_id', relationship.id).order('scheduled_for', { ascending: false }).limit(8),
      // Topics either of them queued for this session, not yet marked discussed.
      supabase.from('session_agenda_items').select('text, source, author_user_id, created_at').eq('therapist_client_id', relationship.id).eq('discussed', false).order('created_at', { ascending: true }).limit(20),
      // The therapist's own plan for this client, when they are a Theralink user.
      isExternal ? Promise.resolve({ data: null }) : supabase.from('therapist_treatment_plans').select('presenting_concerns, approach, between_sessions, review_date').eq('therapist_user_id', therapistId).eq('client_user_id', relationship.client_user_id).maybeSingle(),
      isExternal ? Promise.resolve({ data: [] }) : supabase.from('therapist_plan_goals').select('title, status, progress_note, target_date').eq('therapist_user_id', therapistId).eq('client_user_id', relationship.client_user_id).order('created_at', { ascending: true }).limit(12),
    ]);

    if (isExternal) {
      const { data } = await supabase.from('external_clients').select('display_name, notes, email').eq('id', effectiveClientId).maybeSingle();
      profile = data ? { nickname: data.display_name, notes: data.notes, email: data.email } : null;
    } else {
      const [profileRes, checkInsRes, reflectionsRes, momentsRes, toolsRes, assessmentsRes, riskRes, safeRes] = await Promise.all([
        supabase.from('profiles').select('nickname, onboarding_goals, support_goals, coping_patterns, country, timezone').eq('id', effectiveClientId).maybeSingle(),
        supabase.from('check_ins').select('entry_type, mode, moment_type, carrying_tag, trigger_text, feeling_tags, mood_words, body_zones, opening_answer, one_sentence, reflection_text, free_text, prompt_response, helped_response, next_steps, created_at').eq('user_id', effectiveClientId).eq('is_shared_with_therapist', true).gte('created_at', since).order('created_at', { ascending: true }).limit(90),
        supabase.from('reflections').select('title, q1, a1, q2, a2, created_at').eq('user_id', effectiveClientId).eq('shared_with_therapist', true).gte('created_at', sinceConnected).order('created_at', { ascending: true }).limit(40),
        supabase.from('captured_moments').select('kind, text, audio_transcript, source, created_at').eq('user_id', effectiveClientId).eq('is_shared_with_therapist', true).gte('created_at', sinceConnected).order('created_at', { ascending: true }).limit(50),
        supabase.from('user_tool_entries').select('tool_type, entry_data, created_at').eq('user_id', effectiveClientId).eq('is_shared_with_therapist', true).gte('created_at', since).order('created_at', { ascending: true }).limit(60),
        supabase.from('clinical_assessments').select('assessment_type, total_score, severity, created_at').eq('user_id', effectiveClientId).in('assessment_type', ['phq9', 'gad7', 'who5', 'dass21']).gte('created_at', sinceConnected).order('created_at', { ascending: true }).limit(30),
        supabase.from('risk_flags').select('reason, resolved, created_at').eq('user_id', effectiveClientId).order('created_at', { ascending: false }).limit(20),
        supabase.from('safeguarding_alerts').select('source, note, reviewed_at, created_at').eq('client_user_id', effectiveClientId).eq('therapist_user_id', therapistId).order('created_at', { ascending: false }).limit(20),
      ]);
      profile = profileRes.data;
      // Check-up results have no shared flag of their own: they follow the client's check-ins choice.
      const { data: sharing } = await supabase.from('client_privacy_settings').select('*').eq('user_id', effectiveClientId).maybeSingle();
      const sharesFrom = !sharing?.sharing_from || String(sharing.sharing_from) === '-infinity' ? 0 : +new Date(sharing.sharing_from);
      const seesCheckUp = (at: string) => sharing?.share_check_ins === true && sharing.sharing_decided_at !== null && +new Date(at) >= sharesFrom;
      checkIns = checkInsRes.data || [];
      reflections = reflectionsRes.data || [];
      moments = momentsRes.data || [];
      tools = toolsRes.data || [];
      assessments = (assessmentsRes.data || []).filter((a: any) => seesCheckUp(a.created_at));
      riskFlags = riskRes.data || [];
      safeguarding = safeRes.data || [];
    }

    const timeZone = safeTimeZone(profile?.timezone);
    const dateOnly = (value: string | null | undefined) => dateIn(value, timeZone, locale);
    const assignments = assignmentsRes.data || [];
    const notes = notesRes.data || [];
    const sessions = sessionsRes.data || [];
    const lastCompletedSession = sessions.find((s: any) => ['completed', 'ended'].includes(String(s.status))) || sessions.find((s: any) => new Date(s.scheduled_for) < new Date());
    const sinceLastSession = summaryStart({ lastSession: lastCompletedSession?.scheduled_for, connectedAt: relationship.connected_at, shared: [...checkIns, ...reflections, ...moments, ...tools], fallback: since });

    const recentCheckIns = checkIns.filter((c) => new Date(c.created_at) >= new Date(sinceLastSession));
    // Therapists never see mood/stress/sleep/energy ratings: they are not
    // read here, so they cannot reach the brief.
    const allTags = checkIns.flatMap((c) => humanList(feelingsOf(c)));
    const tagCounts = allTags.reduce((acc: Record<string, number>, tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    }, {});
    const topTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([tag, count]) => `${tag} (${count})`);

    const carryingEntries = checkIns
      .map((c) => ({ date: c.created_at, text: checkInWords(c, 700) }))
      .filter((x) => x.text)
      .slice(-35);

    const reflectionEntries = reflections.map((r) => ({
      date: r.created_at,
      title: compactText(r.title, 80),
      text: [r.q1, r.a1, r.q2, r.a2].map((v) => compactText(v, 600)).filter(Boolean).join(' | '),
      // Only what they answered: the question is ours, not theirs.
      answer: compactText(r.a2 || r.a1, 600),
    })).filter((r) => r.text).slice(-25);

    const journalEntries = moments.map((m) => ({
      date: m.created_at,
      source: human(m.source || m.kind),
      text: compactText(m.text || m.audio_transcript, 900),
    })).filter((m) => m.text).slice(-30);

    const toolEntries = tools.map((t) => ({
      date: t.created_at,
      tool: human(t.tool_type),
      data: exerciseWords(t.entry_data, 700),
    })).slice(-30);

    const clinicalTimeline = [
      // A Moment flow is labelled by which one it was rather than as a
      // generic "Check-in". Only their words travel, never ratings.
      ...recentCheckIns.map((c) => {
        const label = c.entry_type === 'moment' ? `Moment (${human(c.moment_type || 'unspecified')})` : c.entry_type === 'journal' ? 'Journal' : 'Check-in';
        const text = compactText(c.trigger_text || checkInWords(c), 160);
        return { date: c.created_at, event: `${label}${text ? `: ${text}` : ''}` };
      }),
      ...journalEntries.filter((j) => new Date(j.date) >= new Date(sinceLastSession)).map((j) => ({ date: j.date, event: `${j.source}: ${j.text}` })),
      ...toolEntries.filter((t) => new Date(t.date) >= new Date(sinceLastSession)).map((t) => ({ date: t.date, event: `Used ${t.tool}. ${t.data}` })),
      ...assignments.filter((a: any) => new Date(a.created_at) >= new Date(sinceLastSession)).map((a: any) => ({ date: a.created_at, event: `Assignment ${human(a.status)}: ${a.title}` })),
    ].sort((a, b) => +new Date(a.date) - +new Date(b.date)).slice(-25);

    const agenda = ((agendaRes as any).data || []) as { text: string; source: string | null; author_user_id: string; created_at: string }[];
    const planRow = (planRes as any).data as { presenting_concerns: string | null; approach: string | null; between_sessions: string | null; review_date: string | null } | null;
    const planGoals = (((goalsRes as any).data || []) as { title: string; status: string; progress_note: string | null; target_date: string | null }[]);
    const GOAL_STATUS: Record<string, string> = { working: 'working on it', achieved: 'achieved', paused: 'paused' };
    const today = new Date().toISOString().slice(0, 10);
    const sinceDate = new Date(sinceLastSession);
    const assignmentsSince = assignments.filter((a: any) => new Date(a.created_at) >= sinceDate || a.status !== 'completed');
    const week = buildWeek({ checkIns, reflections, writing: moments, tools, assignments, since: sinceLastSession, timeZone, locale });
    const dataset: BriefDataset = {
      week,
      client: {
        name: ((await privateClientDetails(supabase, relationship)).custom_label as string) || profile?.nickname || 'Client',
        goals: [...humanList(profile?.onboarding_goals), ...humanList(profile?.support_goals)],
        copingPatterns: humanList(profile?.coping_patterns),
        profileNotes: compactText(profile?.notes, 500),
      },
      sinceLastSessionLabel: dateOnly(sinceLastSession),
      measurementSummary: {
        checkInCount90Days: checkIns.length,
        checkInsSinceLastSession: recentCheckIns.filter((c) => c.entry_type !== 'moment' && c.entry_type !== 'journal').length,
        dominantEmotionWords: topTags,
        assessments: assessments.map((a) => `${human(a.assessment_type)} ${a.total_score} (${human(a.severity)}) on ${dateOnly(a.created_at)}`),
      },
      // Their own words since the last session, newest last, each with where it was written.
      inTheirWords: [
        ...checkIns.filter((c) => new Date(c.created_at) >= sinceDate).map((c) => ({
          at: c.created_at,
          text: checkInWords(c, 700) || compactText(c.trigger_text, 400),
          source: c.entry_type === 'moment' ? `Moment "${human(c.moment_type || 'Moment')}"` : c.entry_type === 'journal' ? 'Journal' : 'Check-in',
        })),
        ...reflectionEntries.filter((r) => new Date(r.date) >= sinceDate).map((r) => ({ at: r.date, text: r.answer, source: 'Reflection' })),
        ...journalEntries.filter((j) => new Date(j.date) >= sinceDate).map((j) => ({ at: j.date, text: j.text, source: j.source || 'Writing' })),
      ].filter((e) => e.text).sort((a, b) => +new Date(a.at) - +new Date(b.at)).slice(-16).map((e) => ({ text: e.text, source: e.source, date: dateOnly(e.at) })),
      momentsUsed: checkIns.filter((c) => c.entry_type === 'moment' && new Date(c.created_at) >= sinceDate).map((c) => `${human(c.moment_type || 'Moment')} on ${dateOnly(c.created_at)}${c.helped_response ? `; said it helped: ${compactText(human(c.helped_response), 120)}` : ''}`).slice(-8),
      carryingEntries,
      reflectionEntries,
      journalEntries,
      practices: {
        sent: assignmentsSince.length,
        completed: assignmentsSince.filter((a: any) => a.status === 'completed' || a.completed_at).length,
        overdue: assignmentsSince.filter((a: any) => a.status !== 'completed' && !a.completed_at && a.due_date && String(a.due_date).slice(0, 10) < today).map((a: any) => `${a.title} (due ${dateOnly(a.due_date)})`),
        items: assignmentsSince.map((a: any) => `${a.title}: ${human(a.status)}${a.due_date ? `, due ${dateOnly(a.due_date)}` : ''}${a.client_notes ? `; they wrote: "${compactText(a.client_notes, 160)}"` : ''}`).slice(0, 20),
      },
      toolsUsed: toolEntries.filter((t) => new Date(t.date) >= sinceDate).map((t) => `${t.tool} on ${dateOnly(t.date)}${t.data ? `: ${t.data}` : ''}`).slice(-12),
      clientTopics: agenda.filter((a) => a.author_user_id !== therapistId).map((a) => compactText(a.text, 200)),
      therapistTopics: agenda.filter((a) => a.author_user_id === therapistId).map((a) => compactText(a.text, 200)),
      carriedFromLastNote: notes.filter((n: any) => n.note_type !== 'session_prep').slice(0, 2).flatMap((n: any) => [compactText(n.next_session_focus, 240), ...(Array.isArray(n.action_items) ? n.action_items.map((i: unknown) => compactText(i, 160)) : [])]).filter(Boolean).slice(0, 6),
      // Earlier notes, dated, so things said weeks ago are not lost: themes, what was agreed, what to pick up.
      earlierSessions: notes.filter((n: any) => n.note_type !== 'session_prep').slice(0, 6).map((n: any) => {
        const parts = [
          Array.isArray(n.key_themes) && n.key_themes.length ? `themes: ${n.key_themes.map((k: unknown) => compactText(k, 60)).filter(Boolean).join(', ')}` : '',
          Array.isArray(n.action_items) && n.action_items.length ? `agreed: ${n.action_items.map((i: unknown) => compactText(i, 120)).filter(Boolean).join('; ')}` : '',
          n.next_session_focus ? `to pick up: ${compactText(n.next_session_focus, 200)}` : '',
          !n.next_session_focus && !(Array.isArray(n.key_themes) && n.key_themes.length) ? compactText(n.content || n.note_content, 260) : '',
        ].filter(Boolean);
        return parts.length ? `${dateOnly(n.session_date || n.created_at)}: ${parts.join('. ')}` : '';
      }).filter(Boolean),
      plan: planRow || planGoals.length ? {
        workingOn: compactText(planRow?.presenting_concerns, 300),
        approach: compactText(planRow?.approach, 240),
        betweenSessions: compactText(planRow?.between_sessions, 240),
        reviewDate: planRow?.review_date ? `${dateOnly(planRow.review_date)}${planRow.review_date <= today ? ' (due now)' : ''}` : '',
        goals: planGoals.map((g) => `Goal "${compactText(g.title, 140)}": ${GOAL_STATUS[g.status] ?? human(g.status)}${g.progress_note ? `. Your note: ${compactText(g.progress_note, 160)}` : ''}`),
      } : null,
      priorTherapistNotes: notes.filter((n: any) => n.note_type !== 'session_prep').map((n: any) => `${dateOnly(n.session_date || n.created_at)} ${human(n.note_type)}: ${compactText(n.content || n.note_content || n.next_session_focus, 320)}`).filter(Boolean),
      risk: {
        activeRiskFlags: riskFlags.filter((f) => !f.resolved).map((f) => `${dateOnly(f.created_at)}: ${human(f.reason)}`),
        recentResolvedRiskFlags: riskFlags.filter((f) => f.resolved).slice(0, 6).map((f) => `${dateOnly(f.created_at)}: ${human(f.reason)}`),
        safeguardingAlerts: safeguarding.map((s) => `${dateOnly(s.created_at)} ${human(s.source)}: ${compactText(s.note, 180)}${s.reviewed_at ? ' (reviewed)' : ' (not reviewed)'}`),
      },
      lowestDays: [],
      clinicalTimeline: clinicalTimeline.map((e) => `${dateOnly(e.date)} — ${e.event}`),
    };

    dataset.hardToSay = findHardToSay(dataset.inTheirWords);
    const systemPrompt = BRIEF_SYSTEM_PROMPT + buildLanguageInstruction(language, BRIEF_LANGUAGE_SCOPE);

    const userPrompt = `Write the pre-session brief from this dataset. Everything dated before the last session is background only.${lastCompletedSession ? '' : ' They have not had a session on Theralink yet: the time covered starts with the first thing the client shared. Do not say "since the last session" or "since we last met".'}

Dataset:
${JSON.stringify({ ...dataset, exercisesToSend: exercisesToSend(), week: { days: week.days, covered: week.overview } }, null, 2)}`;

    // Ask the gateway, retrying on a second model when the first returns an
    // empty completion (reasoning models occasionally spend the whole budget).
    const askModel = async (model: string, maxTokens: number) => {
      const res = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Lovable-API-Key': lovableApiKey },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          max_completion_tokens: maxTokens,
        }),
      });
      if (!res.ok) {
        console.error('AI API error:', model, await res.text());
        return '';
      }
      const body = await res.json();
      return String(body.choices?.[0]?.message?.content ?? '').trim();
    };

    let summary = await askModel('openai/gpt-5-mini', 10000);
    if (!summary) summary = await askModel('google/gemini-2.5-flash', 8000);

    // Written straight from the records when no usable AI reply is available, so the therapist always has the evidence.
    if (!/points to talk about/i.test(summary) || !/since last session/i.test(summary)) {
      if (language !== 'en') {
        dataset.practices.titles = assignmentsSince.map((a: any) => String(a.title));
        dataset.practices.overdueTitles = assignmentsSince.filter((a: any) => a.status !== 'completed' && !a.completed_at && a.due_date && String(a.due_date).slice(0, 10) < today).map((a: any) => String(a.title));
      }
      summary = buildFallbackBrief(dataset, voiceInLanguage(language).say);
    }
    summary = checkSends(summary);

    await supabase.from('audit_logs').insert({
      table_name: 'therapist_session_prep',
      operation: 'GENERATE',
      record_id: effectiveClientId,
      user_id: therapistId,
      details: { clientId: effectiveClientId, relationshipId: relationship.id, timestamp: new Date().toISOString() },
    });

    return json({ summary, generatedAt: new Date().toISOString() });
  } catch (error) {
    console.error('Error generating session prep:', error);
    return json({ error: 'Internal server error' }, 500);
  }
});