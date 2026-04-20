

## Goal
Fix the runtime crash `useAuth must be used within an AuthProvider` on the landing page, caused by the lazy AppShell deferral we shipped last round. Keep the performance win.

## Root cause
`src/App.tsx` defers mounting `AppShell` (which contains `AuthProvider`) on `/` until `requestIdleCallback` fires. But `src/pages/Landing.tsx` calls `useAuth()` synchronously on first render → throws because the provider isn't mounted yet.

## Fix — make Landing provider-agnostic
Switch `Landing.tsx` to use the existing `useAuthSafe()` helper (already exported from `src/lib/auth.tsx`) and treat "no provider yet" as "not logged in".

### Change in `src/pages/Landing.tsx`
- Replace `import { useAuth } from '@/lib/auth'` with `import { useAuthSafe } from '@/lib/auth'`.
- Replace `const { user, loading } = useAuth();` with:
  ```ts
  const auth = useAuthSafe();
  const user = auth?.user ?? null;
  const loading = auth?.loading ?? false; // no provider yet = definitely not signed in
  ```
- Behaviour stays identical once the shell hydrates (auth state then flows in and the `useEffect` redirect to `/dashboard` still runs for logged-in users).

## Why this is the right fix (not "mount AppShell eagerly on /")
- Eagerly mounting AppShell on landing would undo the ~120 KiB JS savings from the previous round and re-introduce the long-task / unused-JS regressions we just fixed.
- `useAuthSafe` was added for exactly this case — the only consumer that needs to render before the provider exists is the public landing page.
- For a logged-in returning visitor, AppShell still mounts within ~1.5 s (idle timeout) and the redirect-to-dashboard `useEffect` fires immediately after, so UX is unchanged.

## Files to change
- `src/pages/Landing.tsx` — swap `useAuth` → `useAuthSafe` and derive `user`/`loading` defensively (≈3 lines).

## Verification
- Reload `/` → no error, hero renders.
- Log in, then visit `/` → still auto-redirects to `/dashboard` once the shell hydrates.
- Lighthouse score on `/` unchanged from the previous round.

## Out of scope
- No changes to AppShell, App.tsx routing, or any other page (they all live inside AppShell already).
- No design or copy changes.

