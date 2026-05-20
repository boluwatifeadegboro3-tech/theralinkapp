# Plan — app-driven bottom nav + real standalone PWA

## Why you can't see the latest updates in preview

`vite-plugin-pwa` is already enabled with `registerType: "autoUpdate"`, `skipWaiting`, and a `NetworkFirst` HTML cache. In the Lovable preview iframe the service worker registers, caches the shell, and then serves stale HTML on subsequent loads — which is exactly why your last set of changes don't show up. We'll add an iframe / preview-host guard so the SW only ever activates on the real published domain, and ship a one-time cleanup so devices that already registered it get unstuck.

---

## 1. App-controlled scroll for the bottom nav

Today `MobileBottomNav` listens to `window` scroll, which on iOS Safari piggybacks on the browser chrome collapsing. In standalone PWA mode there's no chrome to collapse, so the behavior diverges. Fix: scroll happens inside the app's own container, and the nav listens to that.

### New scroll architecture

- New component `src/components/layout/AppScrollContainer.tsx`:
  - Renders a `<main ref>` styled `h-[100dvh] overflow-y-auto overscroll-contain` with `-webkit-overflow-scrolling: touch` and `scroll-behavior: smooth`.
  - Bottom padding `pb-[var(--bottom-nav-height)]` so content never hides under the bar.
  - Publishes its ref to a tiny global store (`useAppScrollRef.ts`) so other components (nav, FAB) can subscribe without prop-drilling.
- New hook `src/hooks/useAppScroll.ts`: subscribes to `scroll`, `scrollend`, `resize`, `visibilitychange` on the container (falls back to `window` if no container is mounted, so non-authenticated routes still work).

### Rewritten `MobileBottomNav`

- Reads scroll from `useAppScroll()` instead of `window`.
- Logic (identical in browser tab and standalone):
  - `nearTop = scrollTop <= 10` → show.
  - `nearBottom = scrollTop >= scrollHeight - clientHeight - 10` → show.
  - `delta > 10` (scroll down) → hide.
  - `delta < -10` (scroll up) → show.
  - 800ms idle safety re-show; reset baseline on `resize` and `visibilitychange`.
- `position: fixed; left:0; right:0; bottom:0;` with `padding-bottom: env(safe-area-inset-bottom)` and a `transform: translateY(0|100%)` 200ms ease-out transition. No reliance on `100vh` (uses `100dvh` on the scroll container instead).

### CaptureFab

- Already subscribes to `useBottomNavVisibility`; we keep that and just make sure it translates with `var(--bottom-nav-height)` as it does today.

### Pages that opt in

- `Dashboard.tsx` — wrap its body in `<AppScrollContainer>` and drop the manual `paddingBottom` style.
- Other pages keep `window` scrolling for now; the hook falls back gracefully so the nav still works there. (Migrating every page is out of scope for this change.)

---

## 2. Make it actually run as a standalone app

### `vite.config.ts` manifest

```ts
manifest: {
  name: "Theralink",
  short_name: "Theralink",
  description: "A quieter place for the work between therapy sessions.",
  theme_color: "#1e3a2f",          // deep forest, matches header
  background_color: "#f7f4ef",     // cream, matches --background
  display: "standalone",
  display_override: ["standalone", "minimal-ui"],
  orientation: "portrait",
  scope: "/",
  start_url: "/?source=pwa",
  icons: [
    { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
    { src: "/icon-512.png",         sizes: "512x512", type: "image/png", purpose: "any maskable" }
  ]
}
```

### `index.html` iOS standalone meta

Add inside `<head>`:

```html
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<meta name="apple-mobile-web-app-title" content="Theralink" />
<meta name="theme-color" content="#1e3a2f" />
```

### Standalone detection

- `src/hooks/useStandalone.ts` — returns `true` when `matchMedia('(display-mode: standalone)').matches` OR `(navigator as any).standalone === true`. Used by the bottom-nav layout to add `env(safe-area-inset-bottom)` padding either way (already true) and to expose a `data-standalone` attribute on `<html>` for any future CSS hooks. The scroll logic itself is identical — we just confirm the same code path runs in both modes.

---

## 3. Preview cache fix (so you can actually see updates)

### Guard SW registration

`vite-plugin-pwa` injects auto-registration on import. We replace `registerType: "autoUpdate"` with `registerType: "prompt"` and add an explicit registration in `src/main.tsx`:

```ts
import { registerSW } from "virtual:pwa-register";

const isInIframe = (() => { try { return window.self !== window.top; } catch { return true; } })();
const host = window.location.hostname;
const isPreviewHost =
  host.includes("lovableproject.com") ||
  host.includes("lovable.app") && host.includes("id-preview--");

if (!isInIframe && !isPreviewHost) {
  idle(() => { registerSW({ immediate: true }); });
} else {
  // Clean up any SW left behind from a previous visit
  navigator.serviceWorker?.getRegistrations().then(rs => rs.forEach(r => r.unregister()));
  caches?.keys().then(keys => keys.forEach(k => caches.delete(k)));
}
```

### Layout / scroll feel polish

- `AppScrollContainer` carries `overscroll-behavior: contain` so rubber-band doesn't bleed into the page chrome.
- Add a tiny rule in `index.css`: `html, body { overscroll-behavior-y: none; }` to stop the document-level bounce in standalone mode.

---

## Files

**New**
- `src/components/layout/AppScrollContainer.tsx`
- `src/hooks/useAppScroll.ts`
- `src/hooks/useStandalone.ts`

**Edited**
- `src/components/MobileBottomNav.tsx` — switch from window to `useAppScroll`.
- `src/pages/Dashboard.tsx` — wrap body in `AppScrollContainer`, drop inline bottom padding.
- `src/main.tsx` — guarded SW registration + preview cleanup.
- `vite.config.ts` — manifest fields + `registerType: "prompt"`.
- `index.html` — iOS standalone meta tags.
- `src/index.css` — `overscroll-behavior-y: none` on html/body.

No database changes. No edits to business logic, auth, or other pages.

## What you should test after I implement

1. Mobile Safari in-browser: scroll the dashboard — nav hides on scroll down, returns on scroll up, always shows at top/bottom.
2. Add to Home Screen on iOS, launch — status bar is chrome-less, nav behavior is identical, FAB stays above the nav, safe-area inset is respected.
3. Preview in Lovable: new code changes appear immediately on reload (no stale SW shell).
