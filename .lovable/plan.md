

## Goal
Push Performance from **~58 → 90+** by attacking the four diagnostics still hurting us:
- 585 KiB unused JS in the landing-page critical path
- 9 long main-thread tasks
- Render-blocking CSS + late LCP discovery
- Missing explicit `width`/`height` on images (CLS)

Accessibility work from the previous round stays in place; this round is pure performance.

## What's actually in the initial bundle today (root cause)
Even though all routes are `lazy()`, the **root layout** (`RootLayout` in `App.tsx`) eagerly imports:
- `AuthProvider`, `SubscriptionProvider`, `TheraMomentProvider`
- `Toaster` (radix), `Sonner`, `OfflineIndicator`, `TooltipProvider`
- `ErrorBoundary`, `SplashScreen`, `ThemeProvider` (next-themes)
- `QueryClientProvider` + `@tanstack/react-query`
- Full `react-router-dom` route table

Plus `Landing.tsx` itself pulls in `framer-motion`-style hooks (`useFadeInOnScroll`, `useScrollProgress`), `useAnalytics`, the full `Footer` (heavy), and `LanguageSelector` (drags the `i18n` detector + 15 namespace keys).

That's where the 585 KiB lives.

## Phase 1 — Trim the landing critical path (biggest win)

### 1. Defer everything a logged-out landing visitor doesn't need
- Move `AuthProvider`, `SubscriptionProvider`, `TheraMomentProvider`, `OfflineIndicator`, `Sonner`, `Toaster` into a **lazy "AppShell"** that loads only after first paint OR when the user navigates off `/`.
- Landing page renders with a minimal shell: `ThemeProvider` + `ErrorBoundary` + router only.
- Auth/subscription contexts are needed by `/auth`, `/dashboard`, `/therapist` etc. — those routes are already lazy, so wrapping them in a lazy shell is safe.

### 2. Lazy-load the landing `Footer` and `LanguageSelector`
- `Footer` is below the fold — wrap in `lazy()` + `Suspense fallback={null}`.
- `LanguageSelector` pulls i18n detector — lazy-load it; render a static "EN" placeholder until idle.

### 3. Drop `framer-motion`-style hooks from above-the-fold landing
- `useFadeInOnScroll` and `useScrollProgress` add IntersectionObserver/listeners that block hydration. Replace the hero's fade-in with a pure CSS `@keyframes` (no JS). Keep observer-based fades only for sections below the fold, gated behind `requestIdleCallback`.

### 4. Defer `useAnalytics` initialization
- Currently runs synchronously on Landing mount. Wrap in `requestIdleCallback` so it doesn't contribute to long tasks during LCP.

## Phase 2 — Eliminate render-blocking + speed up LCP

### 1. Preload the LCP image
Add to `index.html`:
```html
<link rel="preload" as="image" href="/assets/therapist-workspace-hero-[hash].jpg" fetchpriority="high" />
```
Use Vite's `import.meta.glob` or a manifest-based approach so the hashed filename stays correct. Fallback: emit the hero as a static asset under `/public/hero.jpg` with a stable filename and preload that.

### 2. Inline critical CSS for the hero
Use `vite-plugin-critical` or hand-extract the ~3 KB of CSS used above the fold (hero typography, button, badge) and inline it in `<style>` inside `<head>`. The main Tailwind sheet then loads non-blocking via `media="print" onload="this.media='all'"`.

### 3. Reduce the hero JPG further
The hero is currently a JPG covered by an 80 % opaque overlay — the user never sees fine detail. Re-export at **70 % quality, 1600 px wide WebP** (`therapist-workspace-hero.webp`). Expected drop: 200 KB → ~60 KB.

### 4. Add explicit dimensions to every remaining `<img>`
Audit `TheralinkLogo`, `Footer`, marketplace cards, therapist profile cards. Add `width` + `height` attributes (CSS still controls display size). This kills the orange CLS warning.

## Phase 3 — Cut long main-thread tasks

### 1. Split the Tailwind CSS bundle
Enable `build.cssCodeSplit: true` in `vite.config.ts` so per-route CSS only loads with its chunk.

### 2. Tighten `manualChunks`
- Move `next-themes`, `sonner`, `@tanstack/react-query` into a `vendor-app-shell` chunk that only loads with the lazy AppShell — not on landing.
- Keep `vendor-react` minimal (react, react-dom only). Move `react-router-dom` into its own `vendor-router` chunk so we can pre-cache it more aggressively.

### 3. Stagger provider mounting
Mount `QueryClientProvider` immediately, but wrap `TheraMomentProvider` (which subscribes to events) in a `lazy()` boundary that only resolves after the first user interaction or `requestIdleCallback`.

### 4. Stop importing `i18n` synchronously in `main.tsx`
`import "./i18n"` runs at module-eval time. Move it to a lazy import that resolves before the first non-landing route renders, and synchronously expose only the English bundle for the landing page (already partially done — finish the job by removing the eager `import "./i18n"` from `main.tsx`).

## Phase 4 — Cache lifetimes (1.4 MB potential)
Most of this is on Lovable's CDN headers and we can't change response headers from app code, BUT we can:
- Ensure all hashed assets get the long-cache treatment by keeping filenames content-hashed (Vite default — verify).
- Extend the PWA Workbox runtime cache to include `/assets/*` with `CacheFirst` + 1-year expiration so repeat visits hit the SW cache instead of the network.
- Add `?v=hash` to `/theralink-logo.png` references so we can opt into long cache without breaking updates.

## Files to change
- `src/App.tsx` — split into minimal landing shell + lazy AppShell
- `src/main.tsx` — remove eager `i18n` import; defer it
- `src/pages/Landing.tsx` — lazy `Footer`/`LanguageSelector`, replace fade hooks with CSS, defer analytics
- `index.html` — preload LCP image, inline critical CSS, link to deferred main CSS
- `vite.config.ts` — `cssCodeSplit: true`, refined `manualChunks`, extend Workbox runtime cache
- `src/assets/therapist-workspace-hero.jpg` → re-export as `.webp` at lower quality (one-off script)
- Audit pass on `<img>` tags missing `width`/`height` (Footer, TheralinkLogo, marketplace cards)

## Verification
Re-run Lighthouse mobile on `theralinkapp.me` after deploy. Acceptance:
- Performance ≥ 90
- LCP < 2.5 s, TBT < 200 ms, CLS < 0.05
- "Reduce unused JavaScript" diagnostic under 100 KiB
- No long tasks > 50 ms during initial render

## Out of scope
- No design or copy changes
- No new pages or features
- Backend, auth, RLS untouched

