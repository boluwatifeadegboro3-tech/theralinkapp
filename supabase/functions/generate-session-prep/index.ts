import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { checkRateLimit, ipPrefixFromRequest } from '../_shared/rate-limit.ts';
import { verifyJwt } from "../_shared/auth.ts";
import { requireAiConsent } from "../_shared/ai-consent.ts";
import { recentMomentWriting } from "../_shared/moment-writing.ts";
import { WELLBEING_DIMENSIONS, dimensionScore, wellbeingScoreFor } from "../_shared/wellbeing-score.ts";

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

function dateOnly(value: string | null | undefined): string {
  if (!value) return 'Unknown date';
  return new Date(value).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

function avg(values: number[]): string {
  if (!values.length) return 'Not enough data';
  return (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1);
}

function trend(values: number[], inverted = false): string {
  if (values.length < 4) return 'Not enough data';
  const midpoint = Math.floor(values.length / 2);
  const early = values.slice(0, midpoint);
  const recent = values.slice(midpoint);
  const delta = Number(avg(recent)) - Number(avg(early));
  if (Math.abs(delta) < 0.4) return 'Stable';
  if (delta > 0) return inverted ? 'Increasing concern' : 'Improving';
  return inverted ? 'Easing' : 'Declining';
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

    // Never earlier than the connection: therapists see from that day onwards.
    const ninetyDaysAgo = Date.now() - 90 * 24 * 60 * 60 * 1000;
    const connectedAt = relationship?.connected_at ? Date.parse(relationship.connected_at) : NaN;
    const since = new Date(Number.isFinite(connectedAt) ? Math.max(ninetyDaysAgo, connectedAt) : ninetyDaysAgo).toISOString();

    let profile: any = null;
    let checkIns: any[] = [];
    let reflections: any[] = [];
    let moments: any[] = [];
    let tools: any[] = [];
    let riskFlags: any[] = [];
    let safeguarding: any[] = [];

    const [assignmentsRes, notesRes, sessionsRes, agendaRes] = await Promise.all([
      supabase.from('therapist_assignments').select('title, status, assignment_type, instructions, due_date, created_at, completed_at, client_notes').eq('therapist_id', therapistId).eq('client_id', effectiveClientId).order('created_at', { ascending: false }).limit(30),
      supabase.from('therapist_session_notes' as any).select('note_type, session_date, content, note_content, key_themes, action_items, next_session_focus, created_at').eq('therapist_id', therapistId).eq('client_id', effectiveClientId).order('session_date', { ascending: false }).limit(8),
      supabase.from('therapist_client_video_sessions' as any).select('scheduled_for, status, notes').eq('therapist_client_id', relationship.id).order('scheduled_for', { ascending: false }).limit(8),
      supabase.from('session_agenda_items' as any).select('text, source, discussed, author_user_id, created_at').eq('therapist_client_id', relationship.id).eq('discussed', false).order('created_at', { ascending: false }).limit(15),
    ]);

    if (isExternal) {
      const { data } = await supabase.from('external_clients').select('display_name, notes, email').eq('id', effectiveClientId).maybeSingle();
      profile = data ? { nickname: data.display_name, notes: data.notes, email: data.email } : null;
    } else {
      const [profileRes, checkInsRes, reflectionsRes, momentsRes, toolsRes, riskRes, safeRes] = await Promise.all([
        supabase.from('profiles').select('nickname, onboarding_goals, support_goals, coping_patterns, energy_level, intensity_level, country, timezone').eq('id', effectiveClientId).maybeSingle(),
        supabase.from('check_ins').select('entry_type, moment_type, trigger_text, mood_int, stress_int, sleep_quality_int, energy_level_int, feeling_tags, mood_words, body_zones, opening_answer, one_sentence, reflection, reflection_text, free_text, prompt_response, helped_response, additional_notes, next_steps, wellbeing_inputs, created_at').eq('user_id', effectiveClientId).eq('is_shared_with_therapist', true).gte('created_at', since).order('created_at', { ascending: true }).limit(90),
        supabase.from('reflections').select('title, q1, a1, q2, a2, created_at').eq('user_id', effectiveClientId).eq('shared_with_therapist', true).gte('created_at', since).order('created_at', { ascending: true }).limit(40),
        supabase.from('captured_moments').select('kind, text, audio_transcript, source, created_at').eq('user_id', effectiveClientId).eq('is_shared_with_therapist', true).gte('created_at', since).order('created_at', { ascending: true }).limit(50),
        recentMomentWriting(supabase, effectiveClientId, 90, 40, { sharedWithTherapistOnly: true, sinceIso: since }),
        supabase.from('risk_flags').select('reason, resolved, created_at').eq('user_id', effectiveClientId).order('created_at', { ascending: false }).limit(20),
        supabase.from('safeguarding_alerts').select('source, note, reviewed_at, created_at').eq('client_user_id', effectiveClientId).eq('therapist_user_id', therapistId).order('created_at', { ascending: false }).limit(20),
      ]);
      profile = profileRes.data;
      checkIns = checkInsRes.data || [];
      reflections = reflectionsRes.data || [];
      moments = momentsRes.data || [];
      tools = (toolsRes || []).slice().reverse();
      riskFlags = riskRes.data || [];
      safeguarding = safeRes.data || [];
    }

    const assignments = assignmentsRes.data || [];
    const notes = notesRes.data || [];
    const sessions = sessionsRes.data || [];
    const lastCompletedSession = sessions.find((s: any) => ['completed', 'ended'].includes(String(s.status))) || sessions.find((s: any) => new Date(s.scheduled_for) < new Date());
    const sinceLastSession = lastCompletedSession?.scheduled_for || relationship.connected_at || since;

    const recentCheckIns = checkIns.filter((c) => new Date(c.created_at) >= new Date(sinceLastSession));
    // A shared Moment reflection (entry_type === 'moment') routinely has no
    // mood/stress/sleep/energy recorded, unlike an ordinary check-in. Filter
    // out the missing value itself, not Number(null) === 0 -- that would
    // silently count a Moment with no mood as a worst-possible mood of 0
    // and drag every average down (THERALINK_MASTER_ROADMAP.md Phase 4:
    // "unified data structure doesn't break therapist workflows").
    const numeric = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
    const moodValues = checkIns.map((c) => c.mood_int).filter(numeric);
    const stressValues = checkIns.map((c) => c.stress_int).filter(numeric);
    const sleepValues = checkIns.map((c) => c.sleep_quality_int).filter(numeric);
    const energyValues = checkIns.map((c) => c.energy_level_int).filter(numeric);
    const allTags = checkIns.flatMap((c) => humanList([...(c.feeling_tags || []), ...(c.mood_words || [])]));
    const tagCounts = allTags.reduce((acc: Record<string, number>, tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    }, {});
    const topTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([tag, count]) => `${tag} (${count})`);

    const carryingEntries = checkIns
      .map((c) => ({ date: c.created_at, text: compactText(c.opening_answer || c.one_sentence || c.reflection || c.reflection_text || c.free_text || c.prompt_response, 360) }))
      .filter((x) => x.text)
      .slice(-35);

    const reflectionEntries = reflections.map((r) => ({
      date: r.created_at,
      title: compactText(r.title, 80),
      text: [r.q1, r.a1, r.q2, r.a2].map((v) => compactText(v, 220)).filter(Boolean).join(' | '),
    })).filter((r) => r.text).slice(-25);

    const journalEntries = moments.map((m) => ({
      date: m.created_at,
      source: human(m.source || m.kind),
      text: compactText(m.text || m.audio_transcript, 300),
    })).filter((m) => m.text).slice(-30);

    const toolEntries = tools.map((t: any) => ({
      date: t.at,
      tool: human(t.source),
      data: compactText(t.text, 260),
    })).slice(-30);

    const clinicalTimeline = [
      // A Moment flow (entry_type === 'moment') is labelled by which one it
      // was rather than as a generic "Check-in", and only states a mood/
      // stress number when one was actually recorded -- most Moment rows
      // don't set these fields at all.
      ...recentCheckIns.map((c) => {
        const label = c.entry_type === 'moment' ? `Moment (${human(c.moment_type || 'unspecified')})` : 'Check-in';
        const stats = [
          typeof c.mood_int === 'number' ? `mood ${c.mood_int}/10` : null,
          typeof c.stress_int === 'number' ? `stress ${c.stress_int}/10` : null,
          c.sleep_quality_int ? `sleep ${c.sleep_quality_int}/5` : null,
          c.energy_level_int ? `energy ${c.energy_level_int}/5` : null,
        ].filter(Boolean).join(', ');
        const text = compactText(c.trigger_text || c.one_sentence || c.reflection_text || c.free_text, 160);
        return { date: c.created_at, event: `${label}${stats ? `: ${stats}` : ''}${text ? `. ${text}` : ''}` };
      }),
      ...journalEntries.filter((j) => new Date(j.date) >= new Date(sinceLastSession)).map((j) => ({ date: j.date, event: `${j.source}: ${j.text}` })),
      ...toolEntries.filter((t) => new Date(t.date) >= new Date(sinceLastSession)).map((t) => ({ date: t.date, event: `Used ${t.tool}. ${t.data}` })),
      ...assignments.filter((a: any) => new Date(a.created_at) >= new Date(sinceLastSession)).map((a: any) => ({ date: a.created_at, event: `Assignment ${human(a.status)}: ${a.title}` })),
    ].sort((a, b) => +new Date(a.date) - +new Date(b.date)).slice(-25);

    // Wellbeing: the canonical five-rating score (same formula as the app and
    // emails), not mood alone. Entries without all five ratings never get a score.
    const wbRows = checkIns.filter((c: any) => c.wellbeing_inputs);
    const wbSince = wbRows.filter((c: any) => new Date(c.created_at) >= new Date(sinceLastSession));
    const wellbeing = {
      scoreSinceLastSession: wellbeingScoreFor(wbSince),
      scoreLast90Days: wellbeingScoreFor(wbRows),
      areasSinceLastSession: WELLBEING_DIMENSIONS.map(({ key, label }) => {
        const v = wbSince.map((c: any) => dimensionScore(c.wellbeing_inputs, key)).filter((x: number | null): x is number => x !== null);
        return v.length ? `${label} ${Math.round(v.reduce((a: number, b: number) => a + b, 0) / v.length)}/100` : null;
      }).filter(Boolean),
      note: 'Scores are 0-100, higher is better for every area (stress is reversed).',
    };

    // Each Moment they did, and whether they said it helped.
    const momentsUsed = recentCheckIns.filter((c: any) => c.entry_type === 'moment').map((c: any) => {
      const helped = c.helped_response === 'better' ? 'felt better after' : c.helped_response === 'worse' ? 'felt worse after' : c.helped_response === 'same' ? 'felt the same after' : 'no answer on whether it helped';
      const text = compactText(c.trigger_text || c.free_text || c.one_sentence || c.reflection_text, 200);
      return `${dateOnly(c.created_at)} ${human(c.moment_type || 'Moment')}: ${helped}${text ? `. They wrote: "${text}"` : ''}`;
    }).slice(-20);

    const agenda = ((agendaRes as any).data || []).map((a: any) => `${a.author_user_id === therapistId ? 'You added' : a.source === 'thera' ? 'Saved from Thera by the client' : 'Client added'}: ${compactText(a.text, 160)}`);

    const dataset = {
      client: {
        name: (relationship.settings as any)?.custom_label || profile?.nickname || 'Client',
        goals: [...humanList(profile?.onboarding_goals), ...humanList(profile?.support_goals)],
        copingPatterns: humanList(profile?.coping_patterns),
        profileNotes: compactText(profile?.notes, 500),
      },
      measurementSummary: {
        checkInCount90Days: checkIns.length,
        checkInsSinceLastSession: recentCheckIns.length,
        averageMood: avg(moodValues),
        averageStress: avg(stressValues),
        averageSleep: avg(sleepValues),
        averageEnergy: avg(energyValues),
        moodTrend: trend(moodValues),
        stressTrend: trend(stressValues, true),
        sleepTrend: trend(sleepValues),
        energyTrend: trend(energyValues),
        dominantEmotionWords: topTags,
      },
      wellbeing,
      momentsUsed,
      topicsTheyWantToDiscuss: agenda,
      carryingEntries,
      reflectionEntries,
      journalEntries,
      therapeuticToolEntries: toolEntries,
      assignments: assignments.map((a: any) => `${a.title} — ${human(a.status)} (${human(a.assignment_type)})${a.client_notes ? `; client note: ${compactText(a.client_notes, 160)}` : ''}`).slice(0, 25),
      priorTherapistNotes: notes.map((n: any) => `${dateOnly(n.session_date || n.created_at)} ${human(n.note_type)}: ${compactText(n.content || n.note_content || n.next_session_focus, 320)}`).filter(Boolean),
      risk: {
        activeRiskFlags: riskFlags.filter((f) => !f.resolved).map((f) => `${dateOnly(f.created_at)}: ${human(f.reason)}`),
        recentResolvedRiskFlags: riskFlags.filter((f) => f.resolved).slice(0, 6).map((f) => `${dateOnly(f.created_at)}: ${human(f.reason)}`),
        safeguardingAlerts: safeguarding.map((s) => `${dateOnly(s.created_at)} ${human(s.source)}: ${compactText(s.note, 180)}${s.reviewed_at ? ' (reviewed)' : ' (not reviewed)'}`),
      },
      clinicalTimeline: clinicalTimeline.map((e) => `${dateOnly(e.date)} — ${e.event}`),
    };

    const systemPrompt = `You are a senior clinical assistant preparing a therapist for their next session with a client.

You do not diagnose and you do not replace the therapist's judgement. You turn what the client chose to share in Theralink into a clear, detailed briefing the therapist can read in about two minutes.

Writing rules:
- Plain, professional English. Short sentences. Third person ("they").
- Be specific: name the Moments, tools and practices they used, quote short phrases they wrote, and give dates.
- Wellbeing means the five-area score (mood, stress, sleep, daily life, coping), not mood alone. Use the numbers given; never invent numbers.
- Never show internal identifiers, slugs, snake_case, JSON keys or database values. Translate them into natural words.
- If there is little data, say so plainly in one line rather than padding.
- Use "- " bullets under each heading. No bold, no numbering, no emoji.

Output exactly these headings, each on its own line starting with "## ", in this order:
## In short
(2 to 3 sentences: how the time since the last session went overall.)
## What they shared
(The main things they wrote and talked about in check-ins, reflections, journal entries and topics they raised. Quote short phrases.)
## Moments and tools they used
(Each Moment or tool, when, what they wrote, and whether it helped.)
## How they've been
(Wellbeing score and the five areas, with change over time, plus sleep and energy patterns.)
## Practices you set
(Each practice and its status, with anything they noted.)
## Going well
## Worth watching
(Risk flags, safeguarding alerts, worsening patterns, or practices not started. Write "Nothing of concern in what they shared." if none.)
## Ideas to talk about
(3 to 5 short topics for the session, each one line, phrased as something to explore.)
## Since last session
(A short dated timeline, oldest first, at most 8 lines.)
## How sure this is
(One line: how much data this is based on.)`;

    const userPrompt = `Prepare the session briefing from this dataset. Keep it clinically useful and avoid generic filler.

Dataset:
${JSON.stringify(dataset, null, 2)}`;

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

    let summary = await askModel('openai/gpt-5-mini', 3000);
    if (!summary) summary = await askModel('google/gemini-2.5-flash', 3000);

    if (!summary) {
      // Deterministic fallback so the therapist always sees the evidence.
      const m = dataset.measurementSummary;
      const lines = [
        '## In short',
        `- ${dataset.client.name}. ${m.checkInCount90Days} check-ins in the last 90 days, ${m.checkInsSinceLastSession} since the last session.`,
        dataset.client.goals.length ? `- Goals: ${dataset.client.goals.join(', ')}.` : '- Goals: not yet shared.',
        '',
        '## How they\'ve been',
        dataset.wellbeing.scoreSinceLastSession !== null ? `- Wellbeing ${dataset.wellbeing.scoreSinceLastSession}/100 since the last session.` : '- Wellbeing: not enough five-area ratings yet.',
        `- Average mood ${m.averageMood ?? 'not recorded'}/10, average stress ${m.averageStress ?? 'not recorded'}/10, sleep ${m.averageSleep ?? 'not recorded'}/5, energy ${m.averageEnergy ?? 'not recorded'}/5.`,
        `- Mood trend ${m.moodTrend}. stress trend ${m.stressTrend}.`,
        m.dominantEmotionWords?.length ? `- Recurring themes: ${m.dominantEmotionWords.join(', ')}.` : '',
        '',
        '## Since last session',
        ...(dataset.clinicalTimeline.length ? dataset.clinicalTimeline.slice(-12).map((e: string) => `- ${e}`) : ['- No entries since the last session.']),
        '',
        '## Worth watching',
        ...(dataset.risk.activeRiskFlags.length ? dataset.risk.activeRiskFlags.map((f: string) => `- ${f}`) : ['- No active risk flags.']),
        '',
        '## How sure this is',
        '- This is a summary of client-entered data, written without AI. Clinical judgement remains with you.',
      ].filter(Boolean);
      summary = lines.join('\n');
    }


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