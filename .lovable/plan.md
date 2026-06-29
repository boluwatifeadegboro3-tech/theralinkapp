## Plan

1. **Fix the app-wide scroll lock**
   - Adjust the global standalone/PWA overflow rule so it only locks the document when the active route has a registered internal scroller.
   - For normal feature pages that rely on document scrolling, allow vertical scrolling again instead of trapping the viewport.

2. **Make feature pages scroll consistently**
   - Add a small route-level scroll class/data flag in the app shell so pages like tools, history, focus areas, check in, and other TheraLink features are not blocked by the PWA overflow lock.
   - Keep the existing dashboard internal scroller behavior intact.

3. **Lower the Thera chat box**
   - Change the Thera chat screen from `overflow-hidden` full-height stacking to a mobile-safe layout that keeps the composer anchored at the bottom.
   - Add `env(safe-area-inset-bottom)` spacing so the input sits near the bottom of the screen instead of floating high above it.
   - Remove smooth auto-scroll behavior inside chat where it can contribute to iOS scroll/input jumpiness.

4. **Fix Thera chat empty-state spacing**
   - Reduce the overly tall empty-message area so the greeting remains centered without pushing the composer upward.
   - Keep the cream/clinical visual style and existing Thera header/actions.

5. **Validate on mobile viewport**
   - Check `/thera` and at least one feature page on a phone-sized viewport to confirm the chat input is lower and pages can scroll normally.