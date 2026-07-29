// Thera Pulse — adaptive EMA scheduler.
// Runs 3x/day via pg_cron. For each user with pulse enabled, decides whether
// to insert a new pulse_prompt row based on:
//   - user's frequency setting (off/gentle/balanced/active)
//   - quiet hours (in the user's local timezone if we have one)
//   - whether they already have an active unanswered prompt (< 6h old)
//   - basic context from the wellbeing dimensions table (pick a struggling
//     dimension when possible, otherwise a random general check-in).
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';

type PulseTemplate = {
  key: string;
  text: string;
  kind: 'emotional' | 'behavioral' | 'reflective' | 'somatic' | 'connection';
  dimension?: string;
  scaleLow: string;
  scaleHigh: string;
};

const TEMPLATES: PulseTemplate[] = [
  { key: 'mood_now', text: 'How is your mood right now?', kind: 'emotional', dimension: 'mood', scaleLow: 'Low', scaleHigh: 'Bright' },
  { key: 'stress_now', text: 'How intense does stress feel right now?', kind: 'somatic', dimension: 'stress', scaleLow: 'Calm', scaleHigh: 'Overwhelming' },
  { key: 'energy_now', text: 'How is your energy in this moment?', kind: 'somatic', dimension: 'energy', scaleLow: 'Depleted', scaleHigh: 'Energised' },
  { key: 'sleep_last', text: 'How restorative did last night feel?', kind: 'behavioral', dimension: 'sleep', scaleLow: 'Rough', scaleHigh: 'Deep' },
  { key: 'connection_today', text: 'How connected do you feel to people today?', kind: 'connection', dimension: 'connection', scaleLow: 'Isolated', scaleHigh: 'Connected' },
  { key: 'focus_now', text: 'How focused do you feel right now?', kind: 'behavioral', dimension: 'focus', scaleLow: 'Scattered', scaleHigh: 'Sharp' },
  { key: 'breath_now', text: 'How does your breath feel right now?', kind: 'somatic', dimension: 'body', scaleLow: 'Tight', scaleHigh: 'Open' },
  { key: 'self_kindness', text: 'How kind are you being to yourself in this moment?', kind: 'reflective', dimension: 'self_compassion', scaleLow: 'Harsh', scaleHigh: 'Gentle' },
];

const FREQUENCY_HOURS_GAP: Record<string, number> = {
  off: 0,
  gentle: 12,
  balanced: 6,
  active: 3,
};

function isInQuietHours(now: Date, tz: string | null, quietStart: number, quietEnd: number) {
  let hour = now.getUTCHours();
  if (tz) {
    try {
      hour = Number(new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hour12: false }).format(now));
    } catch (_e) { /* fall back to UTC */ }
  }
  if (quietStart === quietEnd) return false;
  if (quietStart < quietEnd) return hour >= quietStart && hour < quietEnd;
  return hour >= quietStart || hour < quietEnd; // overnight window
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return new Response('missing env', { status: 500, headers: corsHeaders });

  // Only the internal scheduler (CRON_SECRET) or service-role callers may run
  // this all-user batch job. Prevents any signed-in user from spamming pulses.
  const cronSecret = Deno.env.get('CRON_SECRET');
  const providedCron = req.headers.get('x-cron-secret');
  const authHeader = req.headers.get('Authorization') ?? '';
  const isCron = !!cronSecret && providedCron === cronSecret;
  const isServiceRole = authHeader === `Bearer ${key}`;
  if (!isCron && !isServiceRole) {
    return new Response(JSON.stringify({ error: 'forbidden' }), {
      status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const admin = createClient(url, key);


  const { data: users } = await admin
    .from('pulse_settings')
    .select('user_id, frequency, quiet_start_hour, quiet_end_hour, timezone')
    .neq('frequency', 'off');
  if (!users || users.length === 0) {
    return new Response(JSON.stringify({ ok: true, scheduled: 0 }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const now = new Date();
  let scheduled = 0;

  for (const row of users) {
    const gapHours = FREQUENCY_HOURS_GAP[row.frequency] ?? 6;
    if (gapHours === 0) continue;
    if (isInQuietHours(now, row.timezone, row.quiet_start_hour, row.quiet_end_hour)) continue;

    // Skip if we already have an active or recent prompt.
    const since = new Date(now.getTime() - gapHours * 3600_000).toISOString();
    const { data: recent } = await admin
      .from('pulse_prompts')
      .select('id, answered_at, dismissed_at')
      .eq('user_id', row.user_id)
      .gte('created_at', since)
      .limit(1);
    if (recent && recent.length > 0) continue;

    // Prefer a dimension currently marked as worsening.
    const { data: dims } = await admin
      .from('wellbeing_dimensions')
      .select('dimension, direction')
      .eq('user_id', row.user_id);
    const worsening = (dims ?? []).filter((d: any) => d.direction === 'worsening').map((d: any) => d.dimension);
    let template: PulseTemplate | undefined;
    if (worsening.length > 0) {
      template = TEMPLATES.find(t => t.dimension && worsening.includes(t.dimension));
    }
    if (!template) template = TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)];

    const expires = new Date(now.getTime() + 6 * 3600_000).toISOString();
    const { error } = await admin.from('pulse_prompts').insert({
      user_id: row.user_id,
      prompt_key: template.key,
      prompt_text: template.text,
      kind: template.kind,
      dimension: template.dimension ?? null,
      scale_low_label: template.scaleLow,
      scale_high_label: template.scaleHigh,
      scheduled_for: now.toISOString(),
      expires_at: expires,
      sent_at: now.toISOString(),
    });
    if (!error) scheduled += 1;
  }

  return new Response(JSON.stringify({ ok: true, scheduled }), {
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
