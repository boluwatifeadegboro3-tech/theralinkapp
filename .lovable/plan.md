## Changes

### 1. "Start Your Application" → new onboarding flow
In `src/pages/BecomeTherapist.tsx`, both `navigate('/therapist-signup')` call sites (line 39 and line 205) get changed to `navigate('/therapist/onboarding')` so the button opens the new therapist onboarding wizard (`TherapistOnboarding.tsx`) instead of the old `TherapistSignup.tsx` form.

The old `/therapist-signup` route stays mounted in `App.tsx` for now (in case any deep links exist) but nothing in the UI points to it anymore.

### 2. Restore the previous welcome email
Revert my recent changes to the welcome-email pipeline back to the original direct-Resend implementation:

- `supabase/functions/send-welcome-email/index.ts` — restore the previous version (commit `911397a4`): direct `RESEND_API_KEY` fetch call, inline branded HTML, no queue / no `send-transactional-email` invocation.
- Delete the new template `supabase/functions/_shared/transactional-email-templates/welcome-email.tsx` I just created.
- Remove the `'welcome-email'` entry from `supabase/functions/_shared/transactional-email-templates/registry.ts`.
- Redeploy `send-welcome-email`.

TherapistSignup / signup call sites keep invoking `send-welcome-email` the same way — they don't need to change because the function's external contract is identical.

### 3. Admin therapist application notification
Left alone — user asked specifically about the welcome/customer email, and the admin notification path was already using the previous pipeline.

## Verification
- Click "Start Your Application" on `/become-therapist` → confirm it lands on the new onboarding wizard.
- Trigger a signup → confirm the previous-style welcome email arrives (Resend logs + inbox).
