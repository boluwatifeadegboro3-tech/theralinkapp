// generate-weekly-recap: builds last-7-day Between Sessions recap for active clients.
// Runs hourly via pg_cron; only fires generation logic between Sun 17:00 and Mon 02:00 UTC.
import { invokeAppEmail } from '../_shared/send-app-email.ts'

import { createClient } from 'jsr:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { getAiConsent, consentAllows } from '../_shared/ai-consent.ts'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_ROLE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY') ?? ''

interface CheckInRow {
  user_id: string
  mood: number | null
  reflection: string | null
  created_at: string
  mood_int: number | null
  stress_int: number | null
  sleep_quality_int: number | null
  energy_level_int: number | null
}

// Mirrors wellbeingScoreFor() in src/hooks/useProgressStory.ts — same
// per-entry average of mood/inverted-stress/sleep/energy (whichever of the
// four were answered), same 1-10 -> 0-100 scaling. Edge functions can't
// import client-side hooks, so this is a deliberate duplicate kept
// formula-identical rather than factored into a shared module across the
// client/Deno boundary. Deliberately NOT extended with the client's
// activity/content nudges (applyActivityAndContentSignal) or its relaxed
// 1-check-in floor — this is a weekly cron email, not the in-app number, so
// the two are allowed to differ in richness; this copy stays a pure,
// noise-floored check-in baseline (kept at the original 3-entry minimum,
// since it has no other signal diluting a single noisy check-in).
function wellbeingScoreFor(rows: CheckInRow[]): number | null {
  const perEntry: number[] = []
  for (const row of rows) {
    const parts: number[] = []
    if (typeof row.mood_int === 'number') parts.push(row.mood_int)
    if (typeof row.stress_int === 'number') parts.push(11 - row.stress_int)
    // sleep_quality_int/energy_level_int are saved as a raw 1-5 pick, not
    // already doubled like mood/stress — ×2 here matches the client's
    // correction (useProgressStory.ts). Without it this score understated
    // by ~20 points on any check-in that answered sleep/energy.
    if (typeof row.sleep_quality_int === 'number') parts.push(row.sleep_quality_int * 2)
    if (typeof row.energy_level_int === 'number') parts.push(row.energy_level_int * 2)
    if (parts.length) perEntry.push(parts.reduce((sum, value) => sum + value, 0) / parts.length)
  }
  if (perEntry.length < 3) return null
  const avg = perEntry.reduce((sum, value) => sum + value, 0) / perEntry.length
  return Math.round(((avg - 1) / 9) * 100)
}

function weekStartUTC(d = new Date()): string {
  const day = d.getUTCDay() // 0 = Sun
  const monday = new Date(d)
  monday.setUTCDate(d.getUTCDate() - ((day + 6) % 7))
  monday.setUTCHours(0, 0, 0, 0)
  return monday.toISOString().slice(0, 10)
}

async function generateInsight(
  reflections: string[],
  topTheme: string | null
): Promise<{ insight: string; topTheme: string | null }> {
  if (!LOVABLE_API_KEY || reflections.length === 0) {
    return { insight: '', topTheme }
  }
  try {
    const prompt = `You are a warm, evidence-based clinician writing a one-sentence weekly insight (max 22 words) for a client based on their check-ins. Plain English. Physiological focus. No clichés. Return JSON: {"insight": "...", "theme": "..."}.

Check-ins:
${reflections.slice(0, 10).map((r, i) => `${i + 1}. ${r}`).join('\n')}`
    const r = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [{ role: 'user', content: prompt }],
      }),
    })
    const j = await r.json()
    const txt = j.choices?.[0]?.message?.content ?? ''
    const match = txt.match(/\{[\s\S]*\}/)
    if (match) {
      const parsed = JSON.parse(match[0])
      return { insight: parsed.insight ?? '', topTheme: parsed.theme ?? topTheme }
    }
  } catch {
    /* noop */
  }
  return { insight: '', topTheme }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  // Auth: require CRON_SECRET header or service-role bearer token
  const cronSecret = Deno.env.get('CRON_SECRET') ?? ''
  const provided = req.headers.get('x-cron-secret') ?? ''
  const authHeader = req.headers.get('Authorization') ?? ''
  const isCron = cronSecret.length > 0 && provided === cronSecret
  const isService = SERVICE_ROLE.length > 0 && authHeader === `Bearer ${SERVICE_ROLE}`
  if (!isCron && !isService) {
    return new Response(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const now = new Date()
  const utcHour = now.getUTCHours()
  const dow = now.getUTCDay()
  // Only run window: Sunday 17:00 UTC → Monday 02:00 UTC
  const inWindow = (dow === 0 && utcHour >= 17) || (dow === 1 && utcHour < 2)

  // Allow manual trigger with ?force=1
  let force = false
  try {
    const url = new URL(req.url)
    force = url.searchParams.get('force') === '1'
  } catch { /* ignore */ }

  if (!inWindow && !force) {
    return new Response(JSON.stringify({ skipped: 'out of window', utcHour, dow }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const sb = createClient(SUPABASE_URL, SERVICE_ROLE)
  const weekStart = weekStartUTC()
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()

  // Find clients who had any activity in last 7 days
  const { data: activeIds } = await sb
    .from('check_ins')
    .select('user_id')
    .gte('created_at', sevenDaysAgo)
    .limit(2000)

  const userIds = Array.from(new Set((activeIds || []).map((r: any) => r.user_id)))
  let generated = 0
  let skipped = 0
  const errors: string[] = []

  for (const userId of userIds) {
    try {
      // Skip if already generated for this week
      const { data: existing } = await sb
        .from('weekly_recaps')
        .select('id')
        .eq('client_id', userId)
        .eq('week_start', weekStart)
        .maybeSingle()
      if (existing) {
        skipped++
        continue
      }

      const [ciRes, prevCiRes, toolRes, profRes] = await Promise.all([
        sb
          .from('check_ins')
          .select('user_id,mood,reflection,created_at,mood_int,stress_int,sleep_quality_int,energy_level_int')
          .eq('user_id', userId)
          .eq('is_shared_with_therapist', true)
          .gte('created_at', sevenDaysAgo),
        // Prior 7-day window, for the wellbeing-score delta below — this is
        // the one number the client only ever saw by opening /progress
        // themselves; surfacing it here is what actually shows "this is
        // working" instead of requiring a visit to notice it.
        sb
          .from('check_ins')
          .select('mood_int,stress_int,sleep_quality_int,energy_level_int')
          .eq('user_id', userId)
          .eq('is_shared_with_therapist', true)
          .gte('created_at', fourteenDaysAgo)
          .lt('created_at', sevenDaysAgo),
        sb
          .from('user_tool_entries')
          .select('id')
          .eq('user_id', userId)
          .gte('created_at', sevenDaysAgo),
        sb
          .from('profiles')
          .select('nickname,email,unsubscribed,public_focus_areas')
          .eq('id', userId)
          .maybeSingle(),
      ])

      const checkIns = (ciRes.data || []) as CheckInRow[]
      const moods = checkIns.map((c) => c.mood).filter((m): m is number => typeof m === 'number')
      const moodAvg = moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : null
      const wellbeingScore = wellbeingScoreFor(checkIns)
      const previousWellbeingScore = wellbeingScoreFor((prevCiRes.data || []) as CheckInRow[])

      // Trend: compare first half vs second half
      const half = Math.floor(checkIns.length / 2)
      let trend: 'up' | 'down' | 'flat' = 'flat'
      if (moods.length >= 4 && half > 0) {
        const firstAvg =
          moods.slice(0, half).reduce((a, b) => a + b, 0) / Math.max(1, half)
        const secondAvg =
          moods.slice(half).reduce((a, b) => a + b, 0) / Math.max(1, moods.length - half)
        if (secondAvg - firstAvg > 0.4) trend = 'up'
        else if (firstAvg - secondAvg > 0.4) trend = 'down'
      }

      const reflections = checkIns
        .map((c) => (c.reflection || '').trim())
        .filter(Boolean)

      const focusAreas = (profRes.data?.public_focus_areas as string[] | null) || []
      const topThemeGuess = focusAreas[0] ?? null
      // This runs as a batch job under the cron/service-role trigger, not a
      // per-request user JWT - but the AI call inside it is still generating
      // content from this specific person's reflections, so their own
      // consent setting still applies, checked per-user here instead of via
      // the single-request requireAiConsent() helper.
      const consent = await getAiConsent(sb, userId)
      const { insight, topTheme } = consentAllows(consent, 'personalization')
        ? await generateInsight(reflections, topThemeGuess)
        : { insight: '', topTheme: topThemeGuess }

      const payload = {
        mood_avg: moodAvg,
        mood_trend: trend,
        check_in_count: checkIns.length,
        skills_practiced: (toolRes.data || []).length,
        top_theme: topTheme,
        insight,
        wellbeing_score: wellbeingScore,
        previous_wellbeing_score: previousWellbeingScore,
      }

      const { error: insertErr } = await sb.from('weekly_recaps').insert({
        client_id: userId,
        week_start: weekStart,
        payload,
      })

      if (insertErr) {
        errors.push(`${userId}: ${insertErr.message}`)
        continue
      }
      generated++

      // Email delivery (best-effort). skip if unsubscribed or no email
      const prof = profRes.data
      if (prof && !prof.unsubscribed && prof.email) {
        try {
          await invokeAppEmail({
            headers: { 'x-cron-secret': Deno.env.get('CRON_SECRET') ?? '' },
        body: {
              templateName: 'weekly-recap',
              recipientEmail: prof.email,
              idempotencyKey: `weekly-recap-${userId}-${weekStart}`,
              templateData: {
                nickname: prof.nickname ?? '',
                checkInCount: payload.check_in_count,
                moodAvg: payload.mood_avg,
                skillsPracticed: payload.skills_practiced,
                topTheme: payload.top_theme,
                insight: payload.insight,
                wellbeingScore: payload.wellbeing_score,
                previousWellbeingScore: payload.previous_wellbeing_score,
              },
            },
          })
          await sb
            .from('weekly_recaps')
            .update({ delivered_email_at: new Date().toISOString() })
            .eq('client_id', userId)
            .eq('week_start', weekStart)
        } catch (e) {
          errors.push(`email ${userId}: ${(e as Error).message}`)
        }
      }
    } catch (e) {
      errors.push(`${userId}: ${(e as Error).message}`)
    }
  }

  return new Response(
    JSON.stringify({ generated, skipped, totalActive: userIds.length, errors: errors.slice(0, 20) }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
})
