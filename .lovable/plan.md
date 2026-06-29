## Goal
The therapist "Welcome to Your Command Centre" tour should show at most **twice** for a new therapist, then never again — including across devices/browsers.

## Current behavior
`src/components/therapist/TherapistOnboardingTour.tsx` already caps at `MAX_SHOWS = 1`, but the counter is stored in a single global `localStorage` key (`therapist_tour_show_count`) that is not namespaced per user. Clearing site data, signing in on another device, or using a different browser resets it, so the tour reappears. There is no server-side record that the therapist has seen it.

## Changes

1. **Persist completion server-side on `profiles`**
   - Add a boolean column `therapist_tour_completed` (default `false`) on `profiles` via a migration.
   - No new RLS needed — therapists already update their own profile row.

2. **Update `TherapistOnboardingTour.tsx`**
   - Set `MAX_SHOWS = 2`.
   - Namespace localStorage key by user id: `therapist_tour_show_count:<userId>`.
   - On mount: load profile; if `therapist_tour_completed === true`, never show. Otherwise read the per-user local counter and show only while `count < 2`. Increment on each show.
   - When the user reaches the final step or clicks "Skip tour" / X, set `therapist_tour_completed = true` on the profile so it never reappears on any device.

3. **No other UI changes** — copy, steps, styling untouched.

## Out of scope
- Client-side app tour rules (separate system).
- Re-triggering the tour from settings.
