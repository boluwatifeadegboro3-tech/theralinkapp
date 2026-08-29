// Auto-generates pre-session digests 24h before each upcoming session.
// Runs as a scheduled job (no JWT). For each upcoming session in the window,
// builds a plain-English narrative summary from the client's last 14 days of
// check-ins, themes, life experiences, and safeguarding flags.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { requireAiConsent, getAiConsent, consentAllows } from "../_shared/ai-consent.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });

  const cronSecret = Deno.env.get('CRON_SECRET');
  const provided = req.headers.get('x-cron-secret');
  const authHeader = req.headers.get('Authorization') || '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const isCron = cronSecret && provided === cronSecret;
  const isService = serviceKey && authHeader === `Bearer ${serviceKey}`;
  if (!isCron && !isService) {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );
  const lovableApiKey = Deno.env.get('LOVABLE_API_KEY')!;

  try {
    const now = new Date();
    const in26h = new Date(now.getTime() + 26 * 3600 * 1000).toISOString();
    const in22h = new Date(now.getTime() + 22 * 3600 * 1000).toISOString();

    // Find scheduled sessions in 22-26h window
    const { data: sessions, error: sErr } = await supabase
      .from('therapist_client_video_sessions')
      .select('id, scheduled_for, therapist_client_id, therapist_clients!inner(therapist_user_id, client_user_id, status)')
      .eq('status', 'scheduled')
      .gte('scheduled_for', in22h)
      .lte('scheduled_for', in26h);

    if (sErr) throw sErr;

    const results: any[] = [];

    for (const s of (sessions || []) as any[]) {
      const tc = s.therapist_clients;
      if (!tc || tc.status !== 'active' || !tc.client_user_id) continue;

      const digestConsent = await getAiConsent(supabase, tc.client_user_id);
      if (!consentAllows(digestConsent, 'therapist_sharing')) continue;

      // Skip if already have a digest
      const { data: existing } = await supabase
        .from('pre_session_digests')
        .select('id')
        .eq('session_booking_id', s.id)
        .maybeSingle();
      if (existing) continue;

      const since = new Date(now.getTime() - 14 * 24 * 3600 * 1000).toISOString();

      const [profileRes, checkInsRes, themesRes, alertsRes] = await Promise.all([
        supabase.from('profiles').select('nickname, life_experiences').eq('user_id', tc.client_user_id).maybeSingle(),
        supabase.from('check_ins')
          .select('created_at, mood_int, stress_int, sleep_quality_int, energy_level_int, feeling_tags, reflection_text, free_text')
          .eq('user_id', tc.client_user_id)
          .eq('is_shared_with_therapist', true)
          .gte('created_at', since)
          .order('created_at', { ascending: false })
          .limit(40),
        supabase.from('check_in_themes')
          .select('theme')
          .eq('user_id', tc.client_user_id)
          .gte('created_at', since),
        supabase.from('safeguarding_alerts')
          .select('source, note, created_at, reviewed_at')
          .eq('client_user_id', tc.client_user_id)
          .gte('created_at', since)
          .order('created_at', { ascending: false }),
      ]);

      const profile: any = profileRes.data || {};
      const checkIns = checkInsRes.data || [];
      const themes = themesRes.data || [];
      const alerts = alertsRes.data || [];

      const themeCounts: Record<string, number> = {};
      themes.forEach((t: any) => { themeCounts[t.theme] = (themeCounts[t.theme] || 0) + 1; });
      const topThemes = Object.entries(themeCounts).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([t]) => t);

      const moods = checkIns.map((c: any) => c.mood_int).filter((n: any) => typeof n === 'number');
      const avgMood = moods.length ? +(moods.reduce((s: number, n: number) => s + n, 0) / moods.length).toFixed(1) : null;
      const reflections = checkIns
        .filter((c: any) => (c.reflection_text || c.free_text || '').trim().length >= 40)
        .slice(0, 6)
        .map((c: any) => `- ${(c.reflection_text || c.free_text).slice(0, 280)}`)
        .join('\n');

      const lifeExp = Array.isArray(profile.life_experiences) ? profile.life_experiences : [];

      const sysPrompt = `You write short, warm, clinically-grounded pre-session summaries for therapists. Plain English. No clinical labels unless the client used them. Frame the client as a whole person, not symptoms. 4-7 sentences. End with one sentence on what might be worth gently checking in on this session.`;

      const userPrompt = `Client (nickname: ${profile.nickname || 'client'}) has a session in ~24 hours.
What they're here for (their words): ${lifeExp.length ? lifeExp.join(', ') : 'not specified'}
Recent check-ins: ${checkIns.length} in the last 14 days. Average mood ${avgMood ?? 'n/a'}/10.
Recurring themes: ${topThemes.length ? topThemes.join(', ') : 'none yet'}
Safeguarding flags in window: ${alerts.length}
${alerts.length ? 'Most recent flag: ' + (alerts[0].note || alerts[0].source) : ''}

Notable reflections (verbatim, may be raw):
${reflections || '(none long enough to quote)'}

Write the digest now.`;

      const aiRes = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${lovableApiKey}`,
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [
            { role: 'system', content: sysPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });

      if (!aiRes.ok) {
        results.push({ sessionId: s.id, status: 'ai_error', code: aiRes.status });
        continue;
      }
      const aiJson = await aiRes.json();
      const narrative: string = aiJson.choices?.[0]?.message?.content?.trim() || '';
      if (!narrative) {
        results.push({ sessionId: s.id, status: 'empty_narrative' });
        continue;
      }

      const riskSummary = alerts.length
        ? `${alerts.length} safeguarding flag(s) in last 14 days. Most recent: ${alerts[0].note || alerts[0].source}.`
        : null;

      const { error: insErr } = await supabase.from('pre_session_digests').insert({
        session_booking_id: s.id,
        therapist_user_id: tc.therapist_user_id,
        client_user_id: tc.client_user_id,
        narrative,
        themes: topThemes,
        risk_summary: riskSummary,
      });
      if (insErr) {
        results.push({ sessionId: s.id, status: 'insert_error', error: insErr.message });
      } else {
        results.push({ sessionId: s.id, status: 'created' });
      }
    }

    return new Response(JSON.stringify({ processed: results.length, results }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
