

## Goal
After a therapist finishes the new 5-question `/therapist-intake` quickstart, route them into the existing rigorous credentialing wizard (`/therapist-signup`) so they complete the professional verification step exactly as before — instead of dropping them straight into `/therapist`.

## Change

### `src/pages/TherapistIntake.tsx`
- On successful submit (after `profiles.update` + `refreshProfile`), replace the redirect target.
  - Current: `setTimeout(() => navigate('/therapist'), 2400);`
  - New: `setTimeout(() => navigate('/therapist-signup'), 2400);`
- Keep the warm welcome screen + confetti exactly as-is (2.4s pause so the "Welcome, Dr {Name}" beat still plays).
- Update the small footer line from "You'll complete clinical credentials inside the console for marketplace listing." to "Next: complete your professional credentials so clients can find you." so the user knows what the next screen is.

### `src/pages/TherapistSignup.tsx` — pre-fill from intake
Read the freshly saved intake fields off `profile` on mount and seed the wizard's initial state so the therapist doesn't re-type what they just answered:
- `professional_title` → title field
- `nickname` → name field
- `practice_modality` → modality / specialties seed
- `email` → already known from auth
Skip step 1 (Account) entirely if the user is already authenticated (they will be, coming from intake) — start the wizard at the Safety / credentials step. This keeps the original 5-step credentialing flow intact for direct `/therapist-signup` visitors but trims the redundant first step for intake-completers.

### Gate to prevent loops
- `TherapistSignup.tsx`: if `profile.therapist_application_status === 'approved'` OR `profile.onboarding_completed && profile.therapist_bio` exist, redirect straight to `/therapist` (returning therapists who already credentialed don't get sent through the wizard again).
- `TherapistIntake.tsx`: existing gate already redirects to `/therapist` when `profile.onboarding_completed`, so re-visits won't replay the intake. Keep as-is.
- `Therapist.tsx` console page: no change — it already lets unverified therapists in and shows the "Complete your professional profile" CTA inside.

## Files
**Edited**
- `src/pages/TherapistIntake.tsx` — redirect to `/therapist-signup` on completion; tweak footer copy.
- `src/pages/TherapistSignup.tsx` — pre-fill from intake values; skip the Account step when already authenticated; redirect already-approved therapists to `/therapist`.

**Not touched**
- `RoleSelect.tsx`, client `Onboarding.tsx`, `Auth.tsx` routing, dashboard, Spiraling button, Admin pill, Console pill, RLS, edge functions.

## Verification
- New therapist signup flow end-to-end:
  1. `/auth` signup → `/role-select` → pick **Therapist** → `/therapist-intake` (5 questions) → "Welcome, Dr {Name}" beat → **`/therapist-signup`** (credentialing wizard, starting at the Safety/credentials step, with title/name/modality pre-filled).
  2. Finishing the credentialing wizard lands on `/therapist-pending` (existing behaviour) until verified, then `/therapist`.
- A therapist who already completed credentialing and revisits `/therapist-signup` is redirected to `/therapist` (no loop).
- A therapist who already finished intake (`onboarding_completed = true`) revisiting `/therapist-intake` is redirected to `/therapist` (existing gate).
- Direct visitors to `/therapist-signup` (e.g. from the marketing "Become a therapist" CTA) still see the full original 5-step wizard including the Account step.
- Mobile (393×587): warm welcome and credentialing wizard render cleanly, no horizontal scroll.

