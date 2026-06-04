## Goal

When a visitor on the landing page clicks the primary CTA ("I'm a therapist →" or "I need support →") instead of "Sign in", the Auth page should open in **signup** mode (the "Create your account" screen) rather than the default login view.

## Current behavior

In `src/components/landing/editorial/EditorialHero.tsx` (line 125), the primary CTA links to:
- Therapist: `/auth` → defaults to **login** mode
- Client: `/questionnaire` → pre-signup questionnaire, not signup

The "Already have an account? Sign in" link correctly points to `/auth?mode=signin`.

## Change

Update the primary CTA `<Link to=...>` in `EditorialHero.tsx` so both audiences land on the signup screen:

- Therapist → `/auth?mode=signup`
- Client → `/auth?mode=signup`

The Auth page already reads `?mode=signup` and renders the "Create your account" view (verified in `src/pages/Auth.tsx` lines 63–64, 396).

## Out of scope

- No changes to the "Sign in" link in the header or the "Already have an account? Sign in" link.
- No changes to the pre-signup questionnaire route itself (still reachable elsewhere if needed).
- No copy or styling changes.

## Note

If you'd prefer clients to still go through the `/questionnaire` flow first (and only therapists to skip straight to signup), let me know and I'll adjust before implementing.
