

## Problem

The app uses a PWA service worker (via `vite-plugin-pwa`) that **precaches all JS, CSS, and HTML files**. On iPhone browsers (Safari), service worker updates are checked infrequently and the old cached version continues to be served even after publishing new code.

The current Workbox config in `vite.config.ts`:
- `registerType: "autoUpdate"` -- this is correct but not sufficient for iOS
- `globPatterns: ["**/*.{js,css,html,ico,png,svg,woff,woff2}"]` -- precaches everything, so old versions persist until the SW updates

## Root Cause

iOS Safari has specific limitations:
1. Service workers are only updated when the page is loaded (not in the background)
2. Even with `autoUpdate`, the **first visit** after a deploy still serves the old cached shell
3. Users must close all tabs and reopen to get the new SW to activate

## Solution

Add a **`skipWaiting`** directive and **navigation fallback** to the Workbox config, plus reduce aggressive precaching of HTML to ensure fresh content loads faster.

### Changes to `vite.config.ts`

Update the `workbox` configuration:

1. Add `skipWaiting: true` -- forces the new service worker to activate immediately instead of waiting for all tabs to close
2. Add `clientsClaim: true` -- makes the new SW take control of all open pages immediately
3. Add `navigateFallback: '/index.html'` with `navigateFallbackAllowlist` -- ensures SPA navigation works correctly
4. Switch API/Supabase calls to `NetworkFirst` strategy so data is always fresh

```text
workbox: {
  globPatterns: ["**/*.{js,css,html,ico,png,svg,woff,woff2}"],
  importScripts: ["/sw-push.js"],
  skipWaiting: true,
  clientsClaim: true,
  navigateFallback: "/index.html",
  navigateFallbackAllowlist: [/^\/(?!\api\/).*/],
  runtimeCaching: [
    // ... existing font caching entries stay the same ...
  ]
}
```

### Immediate User Workaround

Even after this fix is deployed, existing iPhone users with the old SW cached will need to do **one** of these to get the update:
- Close all Safari tabs for the site and reopen
- Or clear website data: Settings > Safari > Advanced > Website Data > find theralinkapp.lovable.app > Delete

After this fix is live, **future** deployments will propagate to iPhones immediately on reload.

## Technical Details

| File | Change |
|------|--------|
| `vite.config.ts` | Add `skipWaiting: true`, `clientsClaim: true`, `navigateFallback`, and `navigateFallbackAllowlist` to the workbox config |

No database or backend changes required.

