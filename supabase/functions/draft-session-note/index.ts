import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { requireAiConsent } from "../_shared/ai-consent.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY')!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    const fullAuthHeader = req.headers.get('Authorization');
    if (!fullAuthHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const token = fullAuthHeader.replace('Bearer ', '');

    const anonClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: fullAuthHeader } },
      auth: { persistSession: false },
    });
    const { data: claimsData, error: claimsError } = await anonClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const therapistId = claimsData.claims.sub;

    // Per-user + per-IP rate limit
    const dsnIp = ipPrefixFromRequest(req);
    const dsnRlUser = await checkRateLimit(`draft-session-note:user:${therapistId}`, 10, 60);
    const dsnRlIp = await checkRateLimit(`draft-session-note:ip:${dsnIp}`, 40, 60);
    if (!dsnRlUser.allowed || !dsnRlIp.allowed) {
      return new Response(JSON.stringify({ error: 'Too many requests.' }), {
        status: 429,
        headers: {
          ...corsHeaders, 'Content-Type': 'application/json',
          'Retry-After': String(Math.max(dsnRlUser.retryAfter, dsnRlIp.retryAfter)),
        },
      });
    }

    const { clientId, sessionType, themes, previousNotes, format } = await req.json();
    const wantsSoap = format === 'soap';

    if (!clientId) {
      return new Response(JSON.stringify({ error: 'clientId required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verify therapist-client relationship
    const { data: relationship, error: relError } = await supabase
      .from('therapist_clients')
      .select('id, settings')
      .eq('therapist_user_id', therapistId)
      .eq('client_user_id', clientId)
      .eq('status', 'active')
      .single();

    if (relError || !relationship) {
      return new Response(JSON.stringify({ error: 'Access denied' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Client's check-ins and reflections feed this AI draft — same
    // therapist_sharing scope generate-pre-session-digest and
    // generate-therapist-summary already gate on.
    const consentDenied = await requireAiConsent(supabase, clientId, "therapist_sharing", corsHeaders);
    if (consentDenied) return consentDenied;

    // Fetch recent client check-ins (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const [profileRes, checkInsRes, goalsRes] = await Promise.all([
      supabase.from('profiles').select('nickname, support_goals, coping_patterns').eq('id', clientId).single(),
      // is_shared_with_therapist must be filtered here, same as every other
      // therapist-facing check_ins read (generate-session-prep,
      // TherapistClient.tsx, ClientOverviewInsights.tsx) -- requireAiConsent
      // above only gates the coarse "AI therapist sharing" feature toggle,
      // not per-entry consent on which specific rows the client chose to
      // share. Without this filter a client's unshared check-ins would
      // leak into an AI-drafted session note.
      supabase.from('check_ins').select('entry_type, moment_type, mood_int, stress_int, feeling_tags, reflection_text, created_at')
        .eq('user_id', clientId).eq('is_shared_with_therapist', true).gte('created_at', sevenDaysAgo).order('created_at', { ascending: false }).limit(7),
      supabase.from('therapist_clients').select('settings').eq('id', relationship.id).single(),
    ]);

    const profile = profileRes.data;
    const checkIns = checkInsRes.data || [];
    const workspaceSettings = goalsRes.data?.settings as any;
    const treatmentGoals = workspaceSettings?.goals || [];

    const clientName = (relationship.settings as any)?.custom_label || profile?.nickname || 'Client';
    
    // A shared Moment reflection (entry_type === 'moment') routinely has no
    // mood/stress recorded -- average over entries that actually have one,
    // not over every entry with a missing value coerced to 0.
    const moodValues = checkIns.map((c) => c.mood_int).filter((v): v is number => typeof v === 'number');
    const stressValues = checkIns.map((c) => c.stress_int).filter((v): v is number => typeof v === 'number');
    const avgMood = moodValues.length > 0
      ? (moodValues.reduce((a, v) => a + v, 0) / moodValues.length).toFixed(1)
      : null;
    const avgStress = stressValues.length > 0
      ? (stressValues.reduce((a, v) => a + v, 0) / stressValues.length).toFixed(1)
      : null;

    const reflections = checkIns.filter(c => c.reflection_text).map(c => `"${c.reflection_text}"`);
    const allTags = checkIns.flatMap(c => c.feeling_tags || []);
    const tagFreq = allTags.reduce((acc: Record<string, number>, tag) => {
      acc[tag] = (acc[tag] || 0) + 1; return acc;
    }, {});
    const topTags = Object.entries(tagFreq).sort((a, b) => (b[1] as number) - (a[1] as number)).slice(0, 5).map(([t]) => t);

    const systemPrompt = wantsSoap
      ? `You are a clinical AI drafting a SOAP-format session note.
Return STRICT JSON with keys: subjective, objective, assessment, plan.
Each value is 2-4 concise clinical sentences in third-person prose. No markdown, no bullets, no preamble.
- subjective: what the client reported (feelings, concerns, in their words).
- objective: your clinical observations (affect, behaviour, engagement).
- assessment: clinical formulation and impressions grounded in the data.
- plan: next steps, interventions, homework, referrals.`
      : `You are a clinical AI assistant helping a therapist draft a concise, professional session note.
Write in third-person clinical language. Be factual, warm, and structured.
Output a ready-to-use session note the therapist can edit, NOT a prep document.
Format: 2-3 short paragraphs. Max 250 words. No bullet points. Use flowing prose.`;

    const userPrompt = `Draft a ${sessionType || 'follow-up'} session note for: ${clientName}

**This week's data (${checkIns.length} check-ins):**
${avgMood ? `- Avg mood: ${avgMood}/10, Avg stress: ${avgStress}/10` : '- No check-in data this week'}
- Dominant feelings: ${topTags.join(', ') || 'not recorded'}
${reflections.length > 0 ? `- Client reflections: ${reflections.slice(0, 2).join('; ')}` : ''}

**Active treatment goals:**
${treatmentGoals.filter((g: any) => !g.done).map((g: any) => `- ${g.text}`).join('\n') || '- Not specified'}

**Themes from this session:** ${(themes || []).join(', ') || 'General check-in'}

${previousNotes ? `**Most recent previous note summary:** ${previousNotes.slice(0, 200)}` : ''}

${wantsSoap ? 'Return the SOAP JSON object now.' : 'Write the session note now:'}`;

    const aiBody: any = {
      model: 'openai/gpt-5-mini',
      service_tier: 'priority',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_completion_tokens: 900,
    };
    if (wantsSoap) aiBody.response_format = { type: 'json_object' };

    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${lovableApiKey}`,
      },
      body: JSON.stringify(aiBody),
    });

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      console.error('AI error:', aiResponse.status, errText);
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit reached. Try again in a moment.' }), {
          status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error('AI request failed');
    }

    const aiData = await aiResponse.json();
    const raw = aiData.choices?.[0]?.message?.content || '';

    if (wantsSoap) {
      let soap = { subjective: '', objective: '', assessment: '', plan: '' };
      try {
        const parsed = JSON.parse(raw);
        soap = {
          subjective: String(parsed.subjective || '').trim(),
          objective: String(parsed.objective || '').trim(),
          assessment: String(parsed.assessment || '').trim(),
          plan: String(parsed.plan || '').trim(),
        };
      } catch (e) {
        console.error('SOAP JSON parse failed:', e instanceof Error ? e.message : 'unknown');
      }
      return new Response(JSON.stringify({ soap }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ draft: raw }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('draft-session-note error:', error);
    return new Response(JSON.stringify({ error: 'Failed to generate draft' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
