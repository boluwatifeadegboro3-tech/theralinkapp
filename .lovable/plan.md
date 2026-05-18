# Restore scroll-aware bottom nav

Bring back the previous behavior on `src/components/MobileBottomNav.tsx`:

- Add `isVisible` state (default `true`) and a `lastScrollY` ref.
- On `window` scroll (passive listener):
  - If `currentY > lastScrollY` and `currentY > 24` → `setIsVisible(false)` (scrolling down past a small threshold).
  - If `currentY < lastScrollY` → `setIsVisible(true)` (scrolling up).
  - Always keep visible when near the top (`currentY < 24`).
  - Update `lastScrollY` to `currentY`.
- Apply `translate-y-full` when hidden, with `transition-transform duration-300 ease-out` for a calm slide consistent with the platform tone.
- Keep fixed positioning, safe-area padding, active-route styling, and role-based items unchanged.

Applies globally (Dashboard and every other page that renders the bottom nav).

## Test
- Dashboard: scroll down → nav slides out; scroll up → nav slides back in; at top → always visible.
- Active route indicator and role-based portal item still render correctly.
