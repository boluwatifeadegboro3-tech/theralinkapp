# Branded loader (Option C) + global arrival philosophy

## 1. Pre-React loader in `index.html`

Replace the existing `#tl-splash` block with a new `#theralink-loader` that uses inline CSS only — no JS animation, no images, no spinner.

Markup inside `<body>` (before `#root`):

```text
<div id="theralink-loader" aria-hidden="true">
  <div class="tl-wordmark">Theralink</div>
  <div class="tl-underline"></div>
  <div class="tl-dots">
    <span></span><span></span><span></span>
  </div>
</div>
```

Inline `<style>` rules:
- `html, body, #root { background:#f7f4ef; margin:0; min-height:100%; }` — cream is painted before first frame, so there is never a white flash.
- `#theralink-loader`: `position:fixed; inset:0; z-index:9999; display:flex; flex-direction:column; align-items:center; justify-content:center; background:#f7f4ef; transition:opacity 400ms ease-out;`
- `.tl-wordmark`: Cormorant Garamond, 32px, weight 400, color `#1e3a2f`, letter-spacing 1px, `opacity:0; transform:translateY(12px); animation: tl-rise 800ms ease-out forwards;`
- `.tl-underline`: `height:1.5px; background:#4a7c6a; width:0; margin-top:14px; animation: tl-draw 600ms ease-out 800ms forwards;`
- `.tl-dots`: flex row, gap 8px, margin-top 18px. Each `span`: 6px circle, `background:#4a7c6a; opacity:0; transform:scale(0); animation: tl-pop 320ms ease-out forwards, tl-bounce 1.2s ease-in-out infinite;` with `animation-delay` of `1600ms, 2000ms` / `1800ms, 2200ms` / `2000ms, 2400ms` so each dot pops in then joins the wave.
- Keyframes:
  - `@keyframes tl-rise { to { opacity:1; transform:translateY(0); } }`
  - `@keyframes tl-draw { to { width:100px; } }`
  - `@keyframes tl-pop { to { opacity:1; transform:scale(1); } }`
  - `@keyframes tl-bounce { 0%,100%{transform:translateY(0);} 50%{transform:translateY(-6px);} }`
- `.tl-loader--out { opacity:0; pointer-events:none; }`
- `@media (prefers-reduced-motion: reduce)`: collapse all animations to a single 200ms fade-in of the wordmark; no bounce.

Cormorant Garamond is already preloaded in `<head>`, so the wordmark renders in its real face on the first paint (with a system serif fallback for the brief swap window).

## 2. Remove handoff in `src/main.tsx`

Update the splash-removal IIFE to target `#theralink-loader` instead of `#tl-splash`, apply `tl-loader--out`, and remove it after 450ms. Keep the existing timing rails:
- minimum display 1500ms (raised from 800ms to match the new sequence so the bounce gets at least one cycle)
- hard cap 3000ms
- start ticking from `window.__tlSplashShownAt` (renamed to `__tlLoaderShownAt`).

## 3. App fade-in underneath the loader

When the loader fades out, `#root` should rise into place. Add a one-shot class toggle in `main.tsx`: when removal starts, add `app-enter` to `#root`, which runs `tl-app-enter` (opacity 0 → 1, scale 0.98 → 1, translateY 6px → 0, 400ms ease-out). Keyframes live in `index.html`'s inline style so they're available immediately.

## 4. Global "arrives the same way" transition primitive

The existing `SoftTransition` already does opacity + translateY + scale, but with different timing per intent. Standardise it on the loader's curve so every screen feels like the same family:
- Default: `opacity 0→1, translateY 8px→0, duration 400ms, ease-out`. Drop the scale unless `releaseOnExit` is set (keep that for Moments).
- Crisis intent unchanged (250ms).
- Reduced motion: 150ms opacity-only (already in place).

Add a matching Tailwind utility `animate-rise-in` in `tailwind.config.ts` (`opacity 0→1, translateY(8px)→0, 400ms ease-out`) and a `.rise-in` class in `src/index.css` for non-Framer surfaces (cards, list items) so anything that can't easily wrap in `SoftTransition` still arrives the same way. No behavioural changes beyond the entrance animation.

## 5. Delete the now-unused React `SplashScreen`

`src/components/SplashScreen.tsx` is superseded by the inline loader. Update its callers (a quick `rg "SplashScreen"` pass) to render `null` or the lighter `PageLoader` already used for route suspense, then remove the file.

## Files touched

- `index.html` — replace splash markup + styles, add app-enter keyframes
- `src/main.tsx` — rename/rewire loader removal, toggle `app-enter` on `#root`
- `src/components/transitions/SoftTransition.tsx` — standardise default timing
- `src/index.css` — add `.rise-in` utility, ensure `#root` has the cream base
- `tailwind.config.ts` — add `rise-in` keyframe + animation token
- `src/components/SplashScreen.tsx` — delete; update imports to `PageLoader`

## Verification

- Throttle DevTools to Slow 3G, hard refresh `/` — confirm cream + wordmark paint on first frame, underline draws at 800ms, dots stagger in and bounce, app fades in once ready.
- Toggle "prefers-reduced-motion: reduce" — confirm static wordmark, no bounce, single fade.
- Navigate between `/dashboard`, `/journal/new`, `/reflect` — confirm each screen arrives with the 400ms rise, no white flash, no horizontal jitter.
