I’ll make two focused fixes only:

1. Bottom menu scroll behavior
- Keep the same icons, labels, routing, colors, and active states.
- Make the footer match the reference recording:
  - visible at the top of the page
  - hides smoothly when scrolling down
  - appears immediately when scrolling up
  - stays in its last state when idle
- Use `visualViewport`/window scroll position safely so mobile browser address-bar movement and momentum scrolling don’t falsely hide/show it.
- Ensure hidden state is just an offscreen transform, not broken pointer events.

2. Second attachment mobile issue
- Fix the unsubscribe page shown in the phone screenshot so it is usable on real mobile browsers:
  - full mobile-height layout using dynamic viewport units
  - card positioned and sized cleanly instead of appearing tiny/awkward in the middle of a huge blank page
  - responsive padding with safe-area support
  - keep the same unsubscribe logic and wording.

Technical details
- Update `src/components/MobileBottomNav.tsx` with a small, stable scroll-direction detector using refs and requestAnimationFrame.
- Update `src/pages/EmailUnsubscribe.tsx` layout classes only; no backend or unsubscribe logic changes.
- Verify against the dashboard/mobile viewport and confirm `/email-unsubscribe` renders properly on a narrow mobile screen.