// Pure wellbeing-score formula, deliberately kept dependency-free (no Deno
// APIs, no jsr:/npm: imports) so it can be imported both by this edge
// function at runtime and directly by a Vitest contract test
// (src/hooks/__tests__/wellbeingScoreContract.test.ts) that asserts this
// stays numerically identical to the client's copy in
// src/hooks/useProgressStory.ts. Edge functions can't import client-side
// React hooks, so the two copies can't be unified into one module across
// the client/Deno boundary — but the shared core formula (mood/inverted-
// stress/sleep×2/energy×2 averaging, 1-10 -> 0-100 scaling) is verified
// equal by that test, so a hand-edit to one side that isn't mirrored in the
// other now fails CI instead of silently shipping. The two are allowed to
// differ in richness beyond that core: this copy deliberately omits the
// client's activity/content nudge (applyActivityAndContentSignal) and uses
// a stricter 3-check-in floor (a weekly cron email, not the live in-app
// number, so it stays a pure, noise-floored check-in baseline) — the
// contract test pins that difference too, not just the matching core.
export interface CheckInRow {
  user_id: string
  mood: number | null
  reflection: string | null
  created_at: string
  mood_int: number | null
  stress_int: number | null
  sleep_quality_int: number | null
  energy_level_int: number | null
}

export function wellbeingScoreFor(rows: CheckInRow[]): number | null {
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
