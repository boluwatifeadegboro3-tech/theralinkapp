

## Goal
Raise the live site Lighthouse scores from **Performance 58 / Accessibility 87** to **Performance 85+ / Accessibility 95+** without changing visual design or functionality.

## Phase 1 — Performance (target: 58 → 85+)

### 1. Aggressive route-level code splitting
Currently `Dashboard`, `CheckIn`, `Progress`, `GetHelp`, `Profile`, `Journal`, `TherapeuticTools`, `SupportChat`, `Growth`, `Activity`, `Reflections`, `EmergencyCalm`, `SkillLibrary`, `Tracks` are all eagerly imported in `App.tsx` — they ship in the initial bundle even for visitors who only see the landing page.
- Convert ALL of them to `lazy()` imports. Only `Landing` should be effectively immediate.
- Add `<link rel="prefetch">` hints (or `import()` warm-up on idle) for `Dashboard` + `Auth` so logged-in users still feel instant.

### 2. Defer non-critical scripts on the landing page
- Move PWA service worker registration to `requestIdleCallback` (runs after first paint).
- Defer push-notification setup, analytics initialization, and `i18n` resource loading for non-default languages until after `load`.
- Lazy-init `Supabase` realtime channels — only connect when a component actually subscribes.

### 3. Image optimization
- Add `loading="lazy"` and `decoding="async"` to every `<img>` below the fold (landing testimonials, feature illustrations, therapist marketplace cards).
- Add explicit `width` / `height` attributes to prevent CLS.
- Convert the 2–3 largest hero PNGs to WebP via a one-off script and update references.

### 4. Reduce render-blocking work
- Inline only critical CSS for the landing hero; defer the rest.
- Audit `framer-motion` usage on the landing page — replace decorative motion with CSS where possible so `vendor-motion` can stay lazy.
- Trim `vendor-radix` chunk: only the Radix primitives actually used on the landing page should load with it.

### 5. Skeleton loading states
- Add lightweight skeletons to Dashboard sections (already partially done) and to the landing page hero so the LCP element appears instantly.

### 6. Font loading
- Add `font-display: swap` and preload the single most-used weight; drop unused weights from the Google Fonts request.

## Phase 2 — Accessibility (target: 87 → 95+)

### 1. Icon-only buttons missing labels
Audit all `<Button variant="ghost" size="icon">` usages and ensure every one has `aria-label`. Known offenders: header nav icons, close buttons in modals, mobile menu trigger, emergency button.

### 2. Image alt text
- Every `<img>` must have `alt=""` (decorative) or descriptive `alt`. Audit landing page, marketplace cards, therapist profiles, blog/illustrations.

### 3. Color contrast
- Audit muted-foreground text on muted backgrounds (e.g. footer links, secondary captions). Bump to meet 4.5:1 where it fails.
- Check the forest-green primary on white CTAs and on dark backgrounds.

### 4. Form labels & landmarks
- Ensure every input has an associated `<label>` (questionnaire, auth, signup wizard).
- Add `<main>`, `<nav>`, `<footer>` landmarks where missing; ensure only one `<h1>` per page.

### 5. Focus states & skip link
- Verify the existing `SkipLink` is the first focusable element and visible on focus.
- Ensure all interactive elements have visible focus rings (Tailwind `focus-visible:ring-*`).

### 6. ARIA on dynamic content
- Add `aria-live="polite"` to toast container and offline indicator.
- Mark loading skeletons with `aria-busy="true"`.

## Files likely to change
- `src/App.tsx` — convert remaining eager imports to `lazy()`, add prefetch.
- `src/main.tsx` — defer PWA + analytics init.
- `src/pages/Landing.tsx` and landing components — image attrs, alt text, contrast.
- `index.html` — font preload + display swap, critical CSS inline.
- `src/components/ui/button.tsx` consumers — add missing `aria-label`s.
- A small `vite` tweak to enable `build.cssCodeSplit` and tighter `manualChunks`.
- One-off image conversion script (run once, output WebP into `public/`).

## Verification
After implementation, re-run Lighthouse on `theralinkapp.me` (mobile, throttled). Acceptance: Performance ≥ 85, Accessibility ≥ 95, no visual regressions on landing, dashboard, signup, therapist console.

## Out of scope
- No design changes.
- No content/copy changes.
- No backend changes.
- SEO/Best Practices scores untouched (already strong).

