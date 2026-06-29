## Plan

1. **Fix the landing page scroll issue**
   - Make the public landing page use the document/window as the scroll surface again instead of being affected by app-style standalone scroll locking.
   - Keep the authenticated app screens on the native-feel scroll container pattern, but avoid locking the landing page in a way that prevents iOS Safari scrolling.

2. **Fix the top overlap shown in the screenshot**
   - Move the fixed landing nav below the iPhone safe area using `env(safe-area-inset-top)`.
   - Add matching top padding to the landing content so the logo/sign in row never sits behind the Dynamic Island/status bar.
   - Ensure the nav has a solid cream background and correct z-index so text does not visually collide with browser chrome.

3. **Reduce scroll hanging**
   - Remove unnecessary `scroll-behavior: smooth` from the primary app scroll container because it can make touch scrolling feel sticky on iOS.
   - Avoid GPU-heavy `will-change: transform` on the whole scroll surface unless actively needed.
   - Keep passive scroll listeners and animation-pausing behaviour already added.

4. **Keep modern app back behaviour**
   - Preserve the current smart back system and overlay back-to-close behaviour.
   - Only adjust scroll/layout code, not Today’s Focus, dashboard content, auth, or backend logic.

5. **Validate on mobile viewport**
   - Check `/` at an iPhone-sized viewport for: scrolling works, the top logo is not under the status bar, and the page can reach lower landing sections.