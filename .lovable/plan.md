# Bottom nav: smooth hide-on-scroll across all pages

## 1. Rewrite scroll logic in `src/components/MobileBottomNav.tsx`

Replace the current accumulated-delta detector with a simpler direction-based one that matches the reference recording:

- `position: fixed`, full width, `z-50`, above page content (already in place).
- State: `isVisible` boolean.
- On `scroll` (passive, throttled via `requestAnimationFrame`):
  - If `window.scrollY <= 10` → always `setIsVisible(true)`.
  - Else if `currentY > lastY` (scrolling down) → `setIsVisible(false)`.
  - Else if `currentY < lastY` (scrolling up) → `setIsVisible(true)`.
  - Update `lastY = currentY`.
- No accumulator, no DELTA buffer — the reference shows immediate response to direction change.
- Hidden state = `translate-y-full` with `transition-transform duration-300 ease-out`. Never `display: none`, never break pointer events.
- Keep `paddingBottom: env(safe-area-inset-bottom)` (already set) so the bar clears the iOS home indicator.
- Keep all existing icons, labels, routing, active states, role-based portal item logic untouched.

## 2. Ensure 96px bottom content padding on every page that mounts the nav

Audit the pages that render `<MobileBottomNav />` and confirm each has `pb-24 md:pb-0` (≈96px) or equivalent on its outermost scroll container so the last content item isn't hidden behind the fixed bar. Pages to verify and normalize to `pb-24 md:pb-0`:

```
Dashboard, Therapist, TherapistClient, TherapistMarketplace,
TherapistProfilePage, Admin, Moderator, Enterprise,
Profile, Progress, Growth, Journal, Reflections, Memory,
Companions, Circles, Tracks, Library, Assessment, AppGuide,
AITransparency, TherapeuticTools, Terms,
components/tracks/PremiumGateView
```

Most already use `pb-28 md:pb-0`; standardize any outliers (or pages missing it entirely) to `pb-24 md:pb-0`.

## 3. FAB shares the nav's visibility

The only floating action surface still visible alongside the nav is the inline "I'm Spiraling" entry on the dashboard and the install prompt — both are inline, not fixed FABs. If a fixed FAB is found during the audit (e.g. inside `InstallPrompt` or any page-level floating button), wrap it so it shares the same translate-y / 300ms transition driven by the nav's `isVisible` state.

Approach: expose `isVisible` via a tiny `useBottomNavVisibility` hook (module-level subscribable store inside `MobileBottomNav.tsx`) so any FAB on the page can `translate-y-[120%]` together with the nav using the same 300ms timing. No prop drilling.

## 4. QA checklist after implementation

- iOS Safari / Chrome mobile / Android Chrome: scroll down → nav slides out smoothly; scroll up (even a few px) → slides in; at top (<10px) → always visible; momentum scroll doesn't flicker; home indicator doesn't clip the bar; last content item is fully reachable above the bar on every nav-mounting page.

## Technical notes

- File touched in step 1: `src/components/MobileBottomNav.tsx` only.
- Step 2 touches the outer `<div>` className of the listed pages (presentation-only).
- Step 3 adds a small module-level store + hook inside `MobileBottomNav.tsx`; no new files unless a fixed FAB is found that needs the hook.
- No backend, routing, i18n, or business-logic changes.
