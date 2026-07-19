## Root cause

The recovery link points to `/auth` (`redirectTo: ${origin}/auth` in `src/pages/Auth.tsx` line 231). But `/auth` is wrapped in `<AuthenticatedRedirect>` in `src/App.tsx` line 227.

When the user clicks the reset email:
1. Supabase exchanges the recovery token in the URL and creates a session (fires `SIGNED_IN`, then `PASSWORD_RECOVERY`).
2. `AuthenticatedRedirect` sees `user` + `profile` and immediately `<Navigate>`s to `/dashboard` (or the therapist workspace) via `resolvePostAuthRoute` — before `Auth.tsx` ever mounts, so its `onAuthStateChange` listener that flips `mode` to `update-password` never runs.

Result: users land on the dashboard already signed in, with no chance to set a new password. This matches the reported behaviour exactly.

Secondary issues found:
- Even if we bypass the guard, `Auth.tsx`'s post-auth `useEffect` (line 108) navigates away as soon as `user && mode !== 'update-password'`. There is a race between `SIGNED_IN` (fires first, sets user) and `PASSWORD_RECOVERY` (flips mode). On a fast render the redirect can win.
- The hash-based detection at line 92 (`hashParams.get('type') === 'recovery'`) is stale — new Supabase links use `?code=...` (PKCE) in the query string, not `#type=recovery`, so that branch never triggers on production links.
- No dedicated `/reset-password` route exists, contradicting the auth knowledge guide and the i18n `updatePassword` strings that are already translated.
- Success state on `/auth` doesn't send the user anywhere afterwards — they stay on the "Password Updated" toast with no CTA to sign in.

## Fix

### 1. New dedicated route `src/pages/ResetPassword.tsx`
- Public route, NOT wrapped in `AuthenticatedRedirect`.
- On mount:
  - If URL has `?code=...`, call `supabase.auth.exchangeCodeForSession(code)` and clear the query string.
  - Otherwise rely on Supabase's automatic hash detection (`#access_token=…&type=recovery`).
  - Subscribe to `onAuthStateChange` to catch `PASSWORD_RECOVERY` as a safety net.
  - Verify a recovery session actually exists via `supabase.auth.getSession()`. If none, show a friendly "This reset link is invalid or has expired — request a new one" state with a link back to `/auth?mode=reset`.
- Render a form with new password + confirm password (reuse existing `passwordSchema`, i18n keys under `auth.updatePassword.*`).
- On submit call `supabase.auth.updateUser({ password })`.
- On success: show confirmation, sign the user out (`supabase.auth.signOut()`) so the recovery session cannot be reused, then navigate to `/auth?mode=login` with a success toast. Signing out also guarantees the recovery token can't be replayed.
- Handle every Supabase error with the friendly `errors.generic` copy (technical message logged to console only).

### 2. Wire the new route
- `src/App.tsx`: add `{ path: "/reset-password", element: <ResetPassword /> }` (no auth wrapper, no gate).

### 3. Point the reset email at the new route
- `src/pages/Auth.tsx` line 230: change `redirectTo` to `${window.location.origin}/reset-password`.

### 4. Harden `AuthenticatedRedirect` against future recovery flows
- If the current URL is `/reset-password` OR the hash contains `type=recovery` OR the query contains a Supabase recovery `code`, render `children` (or `<Navigate to="/reset-password" replace />` when triggered from `/auth`) instead of resolving to the dashboard. This defends the flow even if someone reuses the old `/auth` link.

### 5. Clean up the old inline reset path in `Auth.tsx`
- Remove the `update-password` mode branch and the `PASSWORD_RECOVERY` listener from `Auth.tsx` (now handled by `ResetPassword.tsx`), and keep only the `reset` mode (the "enter your email" step). This eliminates the race in the post-auth `useEffect`.

### 6. Supabase auth configuration (verification only)
- Site URL and additional redirect URLs must include the production domain(s) so `redirectTo` isn't silently rewritten. Verify with `supabase--debug_oauth_server` / `supabase--project_info`; if `https://theralinkapp.me`, `https://www.theralinkapp.me`, `https://theralinkapp.lovable.app`, and the preview host aren't listed, add `/reset-password` variants and update Site URL. No code change — configuration only.
- Recovery email template already uses `{{ .ConfirmationURL }}` (see `supabase/functions/_shared/email-templates/recovery.tsx`); no template edit needed once `redirectTo` is correct.

### 7. Manual production verification
- Trigger reset from `/auth` on production, click the link in the delivered email, confirm the browser lands on `/reset-password` (not `/dashboard`), set a new password, confirm redirect to `/auth?mode=login`, sign in with the new password, then click the original reset link again and confirm it now shows the "link expired/invalid" state (token cannot be reused).

## Files touched

- `src/pages/ResetPassword.tsx` (new)
- `src/App.tsx` (add route)
- `src/pages/Auth.tsx` (change `redirectTo`; remove `update-password` mode and PASSWORD_RECOVERY listener)
- `src/components/auth/AuthenticatedRedirect.tsx` (recovery-aware bypass)

No database, edge function, or email template changes required.
