## Goal

Returning authenticated users should never see the landing page or sign-in screen. Opening TheraLink lands them directly in the workspace that matches their role. Only unauthenticated visitors see marketing.

## What already works

- Supabase client is configured with `persistSession: true` + `autoRefreshToken: true` in `src/integrations/supabase/client.ts`. A valid session in `localStorage` is silently restored on load and refreshed in the background.
- `AuthProvider` subscribes to `onAuthStateChange` and hydrates `user` / `profile` / `userRole`.
- `resolvePostAuthRoute()` already knows how to map a session → correct destination (`/dashboard`, `/therapist`, `/therapist/onboarding`, `/therapist-pending`, `/become-therapist`, `/onboarding`, admin console, etc.) and is fully unit-tested.

## What's broken today

1. **Landing.tsx** waits for auth then hard-codes `navigate('/dashboard')` for *every* authenticated user. A signed-in therapist / admin / pending applicant lands on the client dashboard first, then a second guard bounces them — that flash reads as "I had to log in / re-route again."
2. **Auth.tsx** (the sign-in page) doesn't gate on an existing session either — a returning user visiting `/auth` directly (bookmarks, old tabs, marketing links) is shown the login form even though they're already signed in.
3. There's no shared "already authenticated → send to the right workspace" component, so each public route re-implements the check inconsistently.

## Fix

Create a single `AuthenticatedRedirect` gate and use it on every public/marketing/auth route.

```text
<Route path="/"        element={<AuthenticatedRedirect><Landing /></AuthenticatedRedirect>} />
<Route path="/auth"    element={<AuthenticatedRedirect><Auth /></AuthenticatedRedirect>} />
<Route path="/pre-auth-questionnaire" element={<AuthenticatedRedirect>…</AuthenticatedRedirect>} />
<Route path="/join/:code" …  // keep public, but same gate
```

Behavior:

1. While `loading` is true → render `<SplashScreen />` (no marketing flash).
2. If `!user` → render children (Landing / Auth / etc.).
3. If `user` and `profile` + `userRole` are hydrated:
   - For therapists: fetch latest `therapist_applications.status` (already done inside `TherapistRouteGate` — reuse the same query via a small hook `useTherapistApplicationStatus` that already exists).
   - Compute `resolvePostAuthRoute({ profile, userRole, therapistApplicationStatus })`.
   - `<Navigate to={route} replace />`.

This means:
- Signed-in client opening `theralinkapp.me` → splash → `/dashboard`, never sees Landing.
- Signed-in therapist → splash → `/therapist` (or `/therapist/onboarding` / `/therapist-pending` as appropriate), never sees `/dashboard` flash.
- Signed-in admin → `/admin`.
- Unauthenticated visitor → Landing renders normally.

### Also

- Remove the now-duplicate `if (!loading && user) navigate('/dashboard')` block from `Landing.tsx` (the gate handles it and does so role-aware).
- Same cleanup in `Auth.tsx` — drop any bespoke "if already signed in go to dashboard" logic and rely on the gate.
- Keep `signOut()` behavior untouched: explicit sign-out clears the session (already the case), which is the only user-driven way back to Landing.
- Keep session refresh behavior untouched — Supabase's `autoRefreshToken` already handles silent refresh; expired-and-unrefreshable sessions naturally fall through to Landing.

## Files

- **New:** `src/components/auth/AuthenticatedRedirect.tsx` — the shared gate described above.
- **Edit:** `src/App.tsx` — wrap `/`, `/auth`, `/pre-auth-questionnaire`, `/role-select`, `/become-therapist` public entry points with the gate.
- **Edit:** `src/pages/Landing.tsx` — remove the local `navigate('/dashboard')` effect and the "show splash while user exists" branch (the gate handles both).
- **Edit:** `src/pages/Auth.tsx` — remove any local "already signed in" redirect; rely on the gate.

## Out of scope

- No changes to Supabase auth settings, session lifetime, or storage. Persistence already works; this plan only stops the UI from asking users to re-authenticate that already are.
- No changes to sign-out, password reset, or email-verification flows.
- No changes to `TherapistRouteGate` — it still owns therapist-route protection after the workspace loads.

Reply "go" to implement.
