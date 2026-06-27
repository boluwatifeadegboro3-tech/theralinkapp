# Fix: "I've noticed something" flashes then disappears

## Root cause

In `src/hooks/useTheralinkNotices.ts`, the surface-logging effect inserts a row into `theralink_notices_surfaced` and updates local `surfaced` state right after the notice renders. The `notice` memo depends on `surfaced`, so it re-runs — and the "max one notice per day" gate (`surfacedToday` check) then returns `null`, because a notice *was* surfaced in the last 24h: the one we just rendered. Result: the card appears for a frame and vanishes.

## Fix

Change the per-day gate so it doesn't hide a notice that was logged in this same session/day. Instead of returning `null` when anything was surfaced today, keep the cooldown's intent (don't rotate to a *different* notice mid-day) while still re-displaying the same key:

1. Compute the candidate list first (cheap, pure).
2. If a `surfaced` row exists with `hoursAgo < 24`, return the candidate whose `key` matches that surfaced row (so the same notice stays sticky all day). If none match, return `null`.
3. Otherwise return `candidates[0]` as today.

Also tighten the logging effect to use a functional `setSurfaced` and guard against double-insert if the row is already present, removing `surfaced` from the effect's dependency array to avoid an unnecessary re-run.

## File touched

- `src/hooks/useTheralinkNotices.ts` — restructure the `useMemo` to apply the 1-per-day rule as "pin to today's surfaced key" rather than "return null", and clean up the logging effect dependencies.

No UI, schema, or other hook changes.
