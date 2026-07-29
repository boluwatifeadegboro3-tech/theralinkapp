## Fixes

### 1. Splash screen — subtle loading animation, no flashing
`src/components/SplashScreen.tsx` currently renders a static wordmark. The "flashing multiple times" happens because the splash mounts/unmounts on every Suspense boundary during route hydration.
- Add a calm loading indicator: keep the "Theralink" wordmark, add a slim horizontal progress bar underneath (indeterminate shimmer using an existing keyframe like `animate-pulse` on an `::after` sliver), plus a soft fade-in on mount (`opacity-0 → 100` over ~180ms) so remounts don't flash.
- Add a short min-display delay (~250ms) on the auth-hydration/route Suspense fallback wrapper so the splash doesn't appear for sub-frame flickers. Only render the splash if hydration takes >120ms.

### 2. Today's Focus info popover — more organised
The current `FeatureExplainer` popover on the Today's Focus card shows three walls of text (What it is / What it does / When to use it) with no visual structure (see uploaded screenshot IMG_6134).
- Restructure the popover content: title header with the icon, then three compact labelled rows with clear typographic hierarchy (small caps label, one-sentence body). Tighter line-height, more whitespace between blocks, max-width narrower, and a subtle divider between rows.
- Bullet the four slots (Right now / Later today / This afternoon / Tonight) as a small inline list rather than prose.

### 3. Landing page — button + spacing organisation
Screenshot IMG_6131 shows the audience toggle where "I'm a therapist" wraps to two lines and its underline treatment collides with the pill border, while "I'm here for my wellbeing" also wraps. Overall the hero has uneven vertical rhythm on mobile.
- In `src/components/landing/editorial/EditorialHero.tsx`:
  - Make the toggle a full-width two-column grid on mobile (`grid grid-cols-2 w-full`) so both buttons get equal width, remove the underline on inactive tab (rely on colour + background contrast), keep pill shape.
  - Shorten labels on narrow viewports: "I'm a therapist" stays; "I'm here for my wellbeing" → same copy but allow it to wrap on two lines cleanly by tightening `leading-[1.15]` and reducing horizontal padding from `px-7` to `px-4` on mobile.
  - Tighten vertical rhythm: heading `mb-6 → mb-5`, subline `mb-5 → mb-4`, body `mb-9 → mb-7`, and reduce hero section `pb-12 → pb-10` on mobile.
  - Center-align the "Choose the experience that's right for you" label on mobile so it aligns with the toggle above the headline.

### 4. Header/URL-bar jitter while scrolling
The screen recording top area shows the mobile Safari URL bar collapsing/expanding while scrolling, which visually pushes the sticky `Theralink` header up/down. `DashboardHeader.tsx` already has `bg-background sticky top-0 h-16 transform-gpu will-change-transform` — the jitter is from the browser toolbar behaviour combined with the header sitting flush at `top-0` without `overscroll-behavior` on the body.
- Add `overscroll-behavior-y: none` to the app root (or the dashboard scroll container) so the rubber-band scroll doesn't repaint the header.
- Add `contain: layout paint` to the header element to isolate compositing.
- Ensure `body`/`html` use `min-height: 100dvh` (not `100vh`) so the layout doesn't reflow when the URL bar hides/shows.
- Apply the same three-line fix to the landing nav in `src/pages/Landing.tsx` and any therapist-portal header using the same pattern.

## Technical notes
- Files: `src/components/SplashScreen.tsx`, wherever the Suspense fallback wraps routes (likely `src/main.tsx` or `src/App.tsx`), `src/components/layout/FeatureExplainer.tsx` (or the Today's Focus usage in `src/components/dashboard/YourPathTodayCard.tsx`), `src/components/landing/editorial/EditorialHero.tsx`, `src/components/dashboard/DashboardHeader.tsx`, `src/pages/Landing.tsx`, `src/index.css` for the global `overscroll-behavior` + `100dvh`.
- No backend or schema changes.
- Scope: presentation only.