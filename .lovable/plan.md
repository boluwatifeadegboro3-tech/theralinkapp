

## Goal
Address the four remaining items from the audit screenshots that aren't already covered by the optimizations we just shipped:

1. **Cache lifetimes (1,412 KiB re-downloaded each visit)** — needs CDN cache headers
2. **Tailwind unused CSS (17 KiB)** — verify content paths
3. **Render-blocking Google Fonts** — switch to non-blocking load
4. **DOM size on landing** — lazy-load below-the-fold sections

Items already shipped in the previous round (code splitting, WebP hero, image dimensions, long tasks via lazy AppShell) are NOT repeated here.

## Phase 1 — CDN cache headers (biggest repeat-visit win)

Lovable's deployment serves through a static CDN that respects a `public/_headers` file (Netlify-style). Add one:

```
/assets/*
  Cache-Control: public, max-age=31536000, immutable

/*.html
  Cache-Control: no-cache

/favicon.ico
  Cache-Control: public, max-age=86400

/theralink-logo.png
  Cache-Control: public, max-age=86400
```

This makes hashed `/assets/*` files cache for one year on repeat visits while ensuring the HTML shell is always fresh — eliminating the 1.4 MB re-download.

## Phase 2 — Render-blocking Google Fonts

Current `index.html` loads fonts via a synchronous `<link rel="stylesheet">`. Replace with the non-blocking pattern:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  rel="preload"
  as="style"
  href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap"
/>
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap"
  media="print"
  onload="this.media='all'"
/>
<noscript>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap" />
</noscript>
```

Drops the font request from the critical path entirely.

## Phase 3 — Tailwind content paths audit

Verify `tailwind.config.ts` `content` array covers exactly `./index.html` and `./src/**/*.{ts,tsx}` and nothing extra (no stray `node_modules` globs). If anything is missing or over-broad, tighten it. Expected savings: the 17 KiB unused CSS shown in the audit.

## Phase 4 — Lazy-load below-the-fold landing sections

`Landing.tsx` renders the entire page tree on first paint, inflating DOM size and main-thread time. Split it:

- Hero + first CTA stay eager (above the fold).
- Wrap each below-the-fold section (features, "How it works", testimonials, pricing teaser, FAQ) into individual `lazy()` chunks with `<Suspense fallback={<div className="min-h-[400px]" />}>` to reserve space and avoid CLS.
- Mount each lazily once it scrolls within ~600 px of the viewport using a tiny IntersectionObserver wrapper (`<LazySection>`).

## Files to change
- `public/_headers` *(new)* — CDN cache rules
- `index.html` — non-blocking font load
- `tailwind.config.ts` — verify/tighten `content` paths
- `src/pages/Landing.tsx` — split into eager hero + lazy sections
- `src/components/LazySection.tsx` *(new)* — IntersectionObserver-based lazy wrapper

## Verification
Re-run Lighthouse mobile on `theralinkapp.me` after deploy. Acceptance:
- Performance ≥ 90 on first visit, ≥ 95 on repeat visit
- "Serve static assets with an efficient cache policy" diagnostic resolved (≤ 0 KiB)
- "Eliminate render-blocking resources" diagnostic gone
- DOM size on landing < 800 nodes

## Out of scope
- No design or copy changes
- No backend, auth, or RLS changes
- No further provider/AppShell restructuring (already done)

