## Root cause

`src/App.tsx` uses `createBrowserRouter` with a plain `<Suspense fallback={<PageLoader />}><Outlet /></Suspense>`. There is no `AnimatePresence` at the route boundary, so transitions aren't actually orchestrated: as soon as a lazy chunk resolves React swaps in the new tree, and during the swap any modal/portal/adornment still attached to the old tree (TheraMoment, OfflineIndicator, dashboard splash gate, etc.) can briefly paint over the incoming page — the "flashes of other features." A few page wrappers also rely on inherited `bg-background` instead of a hard solid colour, so the previous frame bleeds through under the fade.

The fix wraps the route boundary in a real single-screen transition pattern (mode="wait", keyed by `location.pathname`), clips the root, and ensures every screen paints a solid colour.

## Changes

1. **`src/App.tsx` — single-screen transition at the route boundary**
   - Replace `RouteFade` with a `<RouteTransition />` component that uses `useLocation()` + `AnimatePresence mode="wait"` from `framer-motion`.
   - Keyed by `location.pathname`; the outgoing motion.div fades out (200ms, opacity 1→0) and unmounts before the incoming motion.div mounts and fades in (400ms, opacity 0→1, scale 0.98→1, translateY 8→0).
   - Incoming wrapper gets `position: relative; z-index: 10; background: #f7f4ef` during entrance; outgoing keeps `z-index: 1`. Never both painted at full opacity simultaneously.
   - Respect `useReducedMotion()` → 150ms opacity-only crossfade.
   - Keep the existing `<Suspense fallback={<PageLoader />}>` *inside* the transition wrapper so a lazy chunk shows the cream surface, not a second screen.
   - `PageLoader` stays as the cream `aria-hidden` div but gains `overflow: hidden` and `position: absolute; inset: 0`.

2. **`src/index.css` — clip the root and guarantee a solid base**
   - `html, body, #root { background-color: #f7f4ef; overflow-x: hidden; }`
   - `#root { position: relative; min-height: 100dvh; overflow: hidden; }` (root clips bleed; individual scroll containers like `AppScrollContainer` already manage their own overflow on inner elements).
   - Add a `.route-frame` utility (`position: relative; min-height: 100dvh; background: #f7f4ef;`) that the route motion wrapper applies so every transitioning frame has a guaranteed solid surface.

3. **`src/pages/Dashboard.tsx` — remove the bare cream gate that can flash mid-transition**
   - The current `if (authLoading || …) return <div aria-hidden />;` returns before the rest of the tree, which is fine, but ensure it uses the same `route-frame` class so the transition wrapper treats it identically (no surprise empty frame stacking under a previous page).

4. **Solid background sweep on top-level page wrappers**
   - Spot-fix any page whose root element is transparent or relies on parent `bg-background`. Initial scan target: `src/pages/Notifications.tsx`, `src/pages/FocusAreas.tsx`, `src/pages/focus/SupportPath.tsx`, `src/pages/Memory.tsx`, `src/pages/Sit.tsx`, `src/pages/Activity.tsx`. Add `bg-background` (cream token) or the existing forest token on dark Moments. Moments already set `background` on `MomentChrome` so they're fine; verify.
   - No copy or layout changes — only ensuring the first element is a solid colour.

5. **AppShell adornments**
   - `AppShellAdornments` (toasters, TheraMoment, OfflineIndicator) currently render as siblings of `{children}`. Wrap that subtree in a `pointer-events-none` fixed layer where appropriate so a stale toast/indicator can't paint inside the outgoing route frame. Existing components that need pointer events re-enable on their own surfaces.

### Technical detail

```tsx
// src/App.tsx (excerpt)
const RouteTransition = () => {
  const location = useLocation();
  const reduce = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        className="route-frame"
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 8 }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{
          duration: reduce ? 0.15 : 0.4,
          ease: [0.25, 0.1, 0.25, 1],
          exit: { duration: 0.2 },
        }}
        style={{ position: 'relative', zIndex: 10, willChange: 'opacity, transform' }}
      >
        <Suspense fallback={<PageLoader />}>
          <NavigationTracker />
          <Outlet />
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
};
```

## Verification

- Run Playwright headed-less in the sandbox: log in via injected Supabase session, navigate Home → Moments/Spiralling → Home → Thera AI → Home → Check-in → Home, capture screenshots between transitions, and confirm no two distinct page contents are simultaneously present in the DOM (`document.querySelectorAll('.route-frame').length === 1` after the 250ms exit window).
- Manual: rapid clicks on bottom nav and notifications bell; expect only cream during the gap, never a previous screen's header/cards.

## Out of scope

- No business logic, data hooks, or copy changes.
- Inline HTML splash in `index.html` is untouched (initial-load only).
- Moment chrome backgrounds stay as-is.
