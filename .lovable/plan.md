## Problem

On `/become-therapist`, clicking **Start Your Application** navigates to `/therapist/onboarding` → white screen.

Root cause: `TherapistOnboarding.tsx` has an unconditional guard:

```ts
const stored = profile?.intent_role || localStorage.getItem('theralink_role_intent');
if (stored === 'client') navigate('/onboarding', { replace: true });
```

A user who originally signed up on the client side (or whose profile still has `intent_role='client'`) is redirected to the client `/onboarding`, which itself gates onward to `/dashboard`; while the cascading redirects resolve, and if any of them momentarily unmount without a fallback, the screen flashes blank. Clicking "Start Your Application" is an unambiguous therapist intent — the guard should not silently kick the user off the therapist wizard.

## Fix

Scope: minimal, presentation-only, no schema/business-logic change.

### 1. `src/pages/BecomeTherapist.tsx`
Update `handleStartApplication` to *explicitly claim therapist intent* before navigating:

- Set `localStorage.setItem('theralink_role_intent', 'therapist')`.
- Best-effort update `profiles.intent_role = 'therapist'` for the current user (fire-and-forget; ignore errors).
- Then `navigate('/therapist/onboarding')`.

### 2. `src/pages/TherapistOnboarding.tsx`
Harden the entry guard so it can never orphan the user:

- Remove the `stored === 'client'` auto-redirect. The user landed here from an explicit therapist CTA; we should let them continue and, on first autosave, upgrade `intent_role` to `'therapist'`.
- Keep the `!user → /auth` guard.
- Ensure a visible fallback while `authLoading || !profile` (branded `SplashScreen`) so a slow profile fetch never renders a white page.

### 3. Guard fallback for the redirect chain
While `RootLayout`'s `<Suspense fallback={<InitialLoader/>}>` covers lazy loading, the render tree can still return `null` briefly during the `useEffect` redirect. Wrap the early return in `TherapistOnboarding` with the existing `SplashScreen` component (already used by `TherapistRouteGate`) to eliminate the blank flash.

## Files touched

- `src/pages/BecomeTherapist.tsx` — set therapist intent before navigating.
- `src/pages/TherapistOnboarding.tsx` — drop the `intent_role==='client'` boot-out, add `SplashScreen` fallback while auth/profile hydrate.

## Verification

- With a fresh client-intent account, sign in → `/become-therapist` → click **Start Your Application** → the 9-step therapist wizard renders (Step 1: Professional profile) instead of a white screen.
- With a returning therapist-intent account, behavior is unchanged.
- No database migration, no policy change, no edge function change.
