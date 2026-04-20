

## Goal
Permanently fix the recurring `useAuth must be used within an AuthProvider` crashes by always mounting `AuthProvider` — but keep the bundle wins by lazy-mounting only the *heavy adornments* inside the shell.

## Root cause (real one)
`App.tsx` defers mounting `<AppShell>` (which holds `AuthProvider`) on `/` until `requestIdleCallback` fires. Any component rendered before that — landing children today, or a future contributor adding a hook to `Footer`, `Header`, `LanguageSelector`, `TheralinkLogo`, etc. — that calls `useAuth()` will crash. We've now hit this twice. With 139 files using `useAuth`, this will keep happening.

The current `/index` crash is the same class of bug: the URL doesn't match any route, so React Router renders `*` → `NotFound` *with no shell*, and something in the SkipLink/Outlet/error path touches `useAuth`.

## Fix — always mount the lightweight providers, defer only the heavy adornments

### 1. `src/components/AppShell.tsx` — split into two layers
- **Always-mounted** (cheap): `AuthProvider`, `SubscriptionProvider`, `TooltipProvider`. These are pure context — kilobytes, not 120 KiB.
- **Lazy-mounted on idle** (heavy): `Toaster`, `Sonner`, `OfflineIndicator`, `TheraMomentProvider`. Wrap them in a child component (`AppShellAdornments`) that's `lazy()`-imported and only mounts after `requestIdleCallback` (the same trick we use today, just one level deeper).

```tsx
// AppShell.tsx (always mounted)
export default function AppShell({ children }) {
  return (
    <AuthProvider>
      <SubscriptionProvider>
        <TooltipProvider>
          {children}
          <Suspense fallback={null}>
            <AppShellAdornments />  {/* lazy + idle-mounted */}
          </Suspense>
        </TooltipProvider>
      </SubscriptionProvider>
    </AuthProvider>
  );
}
```

`AppShellAdornments` is a separate file that imports `Toaster`, `Sonner`, `OfflineIndicator`, `TheraMomentProvider` and renders them. It mounts inside an `useIdleMount()` hook so it doesn't add work to LCP.

### 2. `src/App.tsx` — mount AppShell unconditionally
- Remove the `isLanding` / `shellReady` branching.
- Always wrap `<Outlet />` in `<AppShell>`.
- Keep the `useIdlePrefetch` for warming Dashboard/Auth chunks.

This guarantees `AuthProvider` exists for **every** route — landing, NotFound, future routes, error boundaries, everything.

### 3. `src/pages/Landing.tsx` — restore `useAuth`
- Switch back from `useAuthSafe` to the standard `useAuth`. The provider is now always present, so the safe variant is no longer needed here. (Leaving `useAuthSafe` exported for future edge cases is fine.)

## Why this is safe for performance

| Before (broken) | After (this plan) |
|---|---|
| AppShell deferred on `/` → ~120 KiB saved but provider missing → crashes | AuthProvider/SubscriptionProvider/TooltipProvider always mount (~5–8 KiB combined) — zero crash surface |
| Heavy `Toaster`+`Sonner`+`TheraMoment`+`OfflineIndicator` shipped in initial bundle | Those (~110 KiB combined, the actual bulk) stay lazy + idle-mounted via `AppShellAdornments` |

Net JS regression vs current state: **~5–8 KiB**. Net stability win: **eliminates an entire class of crashes**, including the one in the screenshot.

The other landing wins from the recent rounds stay intact: route splitting, WebP hero, image dimensions, vendor-icons/vendor-radix-shell chunks, LazySection-wrapped Footer + below-the-fold sections, non-blocking fonts, CDN cache headers.

## Files to change
- `src/components/AppShell.tsx` — always mount providers, defer adornments via lazy child
- `src/components/AppShellAdornments.tsx` *(new)* — lazy-loaded Toaster/Sonner/TheraMoment/OfflineIndicator
- `src/App.tsx` — remove `isLanding`/`shellReady` branching, mount AppShell unconditionally
- `src/pages/Landing.tsx` — switch `useAuthSafe` → `useAuth` (provider now always present)

## Verification
- Hard reload `/` → no error, hero renders.
- Visit `/index` (the URL in the screenshot) → renders the NotFound page, no error.
- Log in then visit `/` → still auto-redirects to `/dashboard`.
- Lighthouse mobile on `theralinkapp.me`: Performance still ≥ 90, LCP unchanged (providers add no DOM work).
- Manually open `/circles`, `/dashboard`, `/profile` → toaster/offline-indicator work as before within ~1 s.

## Out of scope
- No changes to any of the 139 `useAuth` consumers.
- No copy, design, or routing changes.
- No backend or RLS changes.

