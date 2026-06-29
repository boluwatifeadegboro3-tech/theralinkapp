## Goal

Push the mobile web experience closer to a native app: kill remaining browser-chrome leaks, eliminate scroll hangs, smooth route transitions, make the back button feel native, and tighten the "Add to Home Screen" prompt for returning users.

Most of the foundation is already in place (PWA manifest, `viewport-fit=cover`, theme color, `AppScrollContainer`, `useIsScrolling`, `SmartBackButton`, `AddToHomeBanner`, route fade transitions). This pass fixes the remaining gaps that cause the "feels like a website" moments and the scroll hangs you described.

---

## 1. Native feel — full-screen & chrome

- `index.html`: add `apple-mobile-web-app-status-bar-style="black-translucent"` so the iOS status bar overlays the cream background instead of leaving a white strip; keep `theme-color` cream for Android.
- Global CSS: enforce `height: 100dvh` on `html, body, #root`, set `overscroll-behavior-y: none` at the root (stops the page-level rubber-band that exposes the browser background), and add `body { -webkit-tap-highlight-color: transparent; touch-action: manipulation; }` to remove the 300ms tap delay and grey flash everywhere (currently only on `.tap-press`).
- Respect safe-area insets on the bottom nav and any fixed-position UI (e.g. `AddToHomeBanner`) using `env(safe-area-inset-bottom)` so nothing sits under the iOS home indicator.

## 2. Scroll hang fix

Symptom: the app freezes briefly when scrolling. Likely causes in the current code:

- `useIsScrolling` declares `let timer` at module/function top-level outside `useEffect`, so every render re-binds a new timer reference and the subscription in `useAppScroll` re-fires; combined with `requestAnimationFrame` already throttling, this still churns on every scroll tick.
- Several animated elements (orb pulse, breath circle, candle flicker, gradient shimmer) keep running while scrolling because the `data-scrolling` CSS hook isn't applied to all of them.
- A few list pages render every history/journal/check-in entry at once.

Fixes:

- Rewrite `useIsScrolling` to hold the timer inside a `useRef` and only attach once; toggle `data-scrolling` via `requestAnimationFrame` only when the value actually changes.
- Audit animation CSS and add `html[data-scrolling="true"] .animate-* { animation-play-state: paused; }` for the orb, breath, flicker, and shimmer classes that aren't yet covered.
- Make sure every scroll listener in custom hooks uses `{ passive: true }` (spot-check `useScrollProgress`, `useFadeInOnScroll`, `useParallax`).
- Add `contain: layout style paint` to card components (history cards, journal cards, check-in cards, moment cards) so long lists don't trigger full-tree layout.
- Cap initial render on History to the first 20 entries with a "Show older" button (cheaper than virtualization and matches the minimalist design).
- Lazy-load below-the-fold images via `loading="lazy" decoding="async"`.

## 3. Smooth transitions

- Confirm `RouteTransition` in `App.tsx` is using `AnimatePresence mode="wait"` with the cream background underneath so there's no white frame between routes; if any route renders its own `<main>` outside the shell, wrap it.
- Add a subtle 120ms slide on back navigation (already partially there) and ensure the outgoing screen is `position: absolute` during exit so layout doesn't reflow.
- Preload the next likely route on idle (dashboard ⇄ check-in, dashboard ⇄ reflect) using `<link rel="modulepreload">` injected at runtime.

## 4. Back button — modern app behaviour

- Audit every page header and replace any remaining `navigate(-1)` / `navigate('/dashboard')` back arrows with `SmartBackButton` so history-aware behaviour is consistent.
- Intercept Android hardware back inside open modals/sheets/drawers: add a small `useBackToClose(open, onClose)` hook that pushes a history entry on open and calls `onClose` on `popstate`. Apply to: Check-in flow exit, Spiral modal, MemoryFactsPanel, AddToHomeBanner, any Sheet/Dialog used on mobile.
- Check-in flow: ensure back arrow steps 5 → 4 → 3 → 2 → 1 → exit (already wired); add the same hardware-back interception so swipe-back / Android back match.
- Make sure `SmartBackButton` is visible (not hidden behind low contrast) on every screen.

## 5. Add to Home Screen prompt

`AddToHomeBanner` already exists. Tighten it:

- Currently triggers after 2 visits. Change to: appears on the 2nd visit, and again on the 5th visit if dismissed (not just after 30 days of silence) — returning users get a second, gentler nudge.
- On iOS, replace the inline `Share` icon hint with a one-screen bottom sheet showing the exact 3 steps with the share glyph, since the inline text is easy to miss.
- Add a tiny "Install Theralink" entry to the Profile page so users can summon the prompt manually after dismissing.
- Hide entirely when `display-mode: standalone` (already done) and when the user is on desktop (already done).

## 6. Verification

- Run Playwright headless at 393×852 (iPhone viewport) against `/dashboard`, `/checkin`, `/history`, `/reflect`: screenshot scroll at 0, 800, 1600 px and confirm no white flashes, paused animations during scroll, and bottom nav respecting safe area.
- Confirm `SmartBackButton` is on every page header via a quick `rg` sweep.
- Check console for scroll-listener warnings ("non-passive event listener").

---

## Technical notes

- Files most likely touched: `index.html`, `src/index.css`, `src/hooks/useIsScrolling.ts`, `src/hooks/useScrollProgress.ts`, `src/hooks/useFadeInOnScroll.ts`, `src/components/pwa/AddToHomeBanner.tsx`, `src/components/navigation/MobileBottomNav.tsx`, `src/App.tsx` (RouteTransition), `src/pages/History.tsx`, any page headers still using raw `navigate(-1)`, plus a new `src/hooks/useBackToClose.ts`.
- No backend, RLS, or schema changes.
- No new dependencies.

## Out of scope

- Full list virtualization (defer until a list actually exceeds ~100 items).
- Wrapping the app in Capacitor for true native — separate decision.
