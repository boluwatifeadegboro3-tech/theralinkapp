# Make the Life Experiences prompt work properly

## What's broken today

The card on the dashboard ("Theralink now understands more of life") looks polished but is essentially non-functional:

1. **"Update now" goes nowhere useful.** It navigates to `/profile?section=life_experiences`, but the Profile page has no such section — the user lands on a page with no editor.
2. **Data shape is inconsistent across the app.** Onboarding saves life experiences as `UserLifeExperience[]` — an array of `{ group, items[] }`. But the dashboard prompt, `Companions.tsx`, and `Memory.tsx` all read it as a flat `string[]` of item ids. Result: a user who filled this in during onboarding still sees the prompt forever, and Companions/Memory show nothing personalised.
3. **"Not now" dismiss is fragile.** It writes `life_experiences: []` to the profile, which both corrupts the shape and silently marks the user as "no experiences" forever.
4. **No re-prompt cadence.** The DB column `profiles.life_experiences_prompted_at` already exists but is never written or read, so we have no way to gently re-ask after months.
5. **Dismiss is local-only** (`localStorage`), so the prompt re-appears on every new device.

## Plan

### 1. Standardise the data shape app-wide

Pick one canonical shape: `UserLifeExperience[]` (the shape Onboarding and `LifeExperienceStep` already produce). Add two helpers in `src/lib/lifeExperiences.ts`:

- `normaliseLifeExperiences(raw): UserLifeExperience[]` — accepts the legacy flat `string[]`, the new grouped shape, or `null`/garbage, and returns the canonical grouped shape. Legacy flat arrays are mapped back to their group via the taxonomy.
- `flattenItemIds(value): string[]` — for the few places (Companions, Memory) that just want the flat list of selected item ids.
- `hasAnyExperience(value): boolean` — single source of truth for "has the user told us anything?".

Update the three readers (`UpdateExperiencesPrompt`, `Companions`, `Memory`) to use these helpers instead of their current `Array.isArray(...) && length > 0` checks.

### 2. Replace the broken "Update now" link with an inline editor

Rather than navigating off the dashboard, open the existing `LifeExperienceStep` inside a bottom sheet / dialog right there. New small component:

- `LifeExperiencesSheet.tsx` — wraps `LifeExperienceStep` in a `Sheet` (mobile) / `Dialog` (desktop) using the existing shadcn primitives. Loads current value from the profile, lets the user toggle, and saves on "Done" with a single `update({ life_experiences, life_experiences_prompted_at: now })` call.

`UpdateExperiencesPrompt` — "Update now" opens this sheet instead of routing to a non-existent page.

### 3. Smarter visibility + dismissal

Replace the localStorage-only flag with a proper rule using `profile.life_experiences_prompted_at`:

- Show the card if `hasAnyExperience(profile.life_experiences) === false` AND (`life_experiences_prompted_at` is null OR older than 60 days).
- "Not now" writes `life_experiences_prompted_at = now` to the profile (no more bogus empty array). Keep a short-lived localStorage cooldown (24h) so the card doesn't reappear within the same session if they dismiss it.
- After a successful save inside the sheet, the card hides immediately (state already reflects the new value via `useAuth`'s profile).

### 4. Re-prompt for users who already have experiences

Add a second, lighter affordance — when the user has experiences but `life_experiences_prompted_at` is older than ~120 days, swap the copy to "Anything shifted? Update what you're carrying" with the same inline editor. This keeps the data fresh without nagging.

### 5. Make the editor itself feel "advanced"

Inside `LifeExperiencesSheet`:

- Show selected count in the header ("3 selected").
- Add a small "Clear all" affordance.
- Persist on "Done", show a `toast` confirmation, and immediately refresh the profile in `useAuth` so dependent surfaces (Companions "For you", Memory "What you're here for", CheckIn adaptive prompts) update without a page reload.
- Keep the existing chip styling from `LifeExperienceStep` — no visual redesign, just wire it up properly.

### 6. Fix the downstream readers

- `Companions.tsx`: switch to `flattenItemIds(profile.life_experiences)` so the "For you" section actually populates for grouped-shape users.
- `Memory.tsx`: same treatment for "What you're here for".
- `CheckIn.tsx`: already handles the grouped shape — no change.

## Out of scope

- No DB migration: the `life_experiences` (jsonb) and `life_experiences_prompted_at` columns already exist.
- No redesign of the card visuals — only behaviour.
- No changes to onboarding flow.
- No i18n strings added in this pass (component currently uses hardcoded English; matches surrounding components).

## Acceptance

- A new user sees the prompt; tapping "Update now" opens an inline editor, saves, and the card disappears.
- A user who completed life experiences during onboarding does **not** see the prompt anymore.
- "Not now" hides the card and it stays hidden across devices for 60 days.
- Companions "For you" and Memory "What you're here for" populate correctly for users who set experiences via either onboarding or the new sheet.
- After ~120 days, an existing user is gently re-prompted to refresh.

## Technical summary

- New: `src/components/profile/LifeExperiencesSheet.tsx`.
- Edits: `src/lib/lifeExperiences.ts` (helpers), `src/components/profile/UpdateExperiencesPrompt.tsx` (logic + sheet), `src/pages/Companions.tsx`, `src/pages/Memory.tsx`.
- No edge functions, no SQL, no auth changes.
