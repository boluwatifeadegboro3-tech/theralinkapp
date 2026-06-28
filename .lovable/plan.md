## Problem

"What are you carrying?" saves selections by **merging** them with whatever was already on the profile, so:
- Deselecting a chip never removes it.
- Switching from "Anxiety" to "Grief" still leaves "Anxiety" in life_experiences.
- Today's Focus regenerates against the merged blob, so it doesn't reflect the user's current pick.

There's also no visible link in the path stage between the chips a user just selected and the focus they get back, which makes "it isn't updating" feel even more true.

## Fix

**1. `src/components/dashboard/YourPathTodayCard.tsx` — CarryingStage.handleContinue**
- Replace, don't merge:
  - `life_experiences` = the experienceIds derived from the currently-checked chips (no `...initialIds`).
  - `custom_focus_areas` = `[customText.trim()]` when "Something else" is checked with text, else `[]`.
- Keep updating `focus_areas_updated_at` to today's timestamp so the focus hook detects staleness.
- After the profile update, also call `supabase.functions.invoke('generate-todays-focus', { body: { force: true } })` (fire-and-forget) so the new path is generated server-side before the user looks at it, instead of waiting for the next mount to notice the cache is stale.
- Disable Continue when nothing is selected (already true). Allow saving a clean empty state when the user unchecks everything — but require at least one selection to leave the stage, same as today.

**2. `src/components/dashboard/YourPathTodayCard.tsx` — PathStage**
- Read `ids`, `customEntries` from `useFocusAreas()` and render a small "Carrying: Anxiety · Grief · I'm sad" chip row directly under the theme/opening line. Map chip ids back to their human labels via the existing `CHIPS` table; fall back to titlecased id for any non-chip life-experience id.
- The chips give the user a visible confirmation that what they picked is what the path is built on. Tapping any chip (or the existing pencil button) opens the carrying editor.

**3. Carrying editor re-entry**
- `useTodaysDailyFocus` already has a `refresh()` method. Expose it via context-less prop: after the carrying editor saves, the parent already swaps stage to `path`, which remounts `PathStage`; the hook's existing `[user?.id, updatedAt]` effect will now refire because `focus_areas_updated_at` changed. No extra plumbing needed beyond step 1's `force: true` invocation.

**4. Re-confirm: this changes behaviour but not data shape**
- No SQL migration. No edge function change. No other UI change. Onboarding flow that writes `life_experiences` from the wizard stays untouched.
