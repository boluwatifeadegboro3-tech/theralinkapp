

# Faster Section Switching

## Problem
Every page is lazy-loaded with `React.lazy()`. When you tap between sections (Dashboard, Check-in, Progress, Profile, Get Help), the browser has to download each page's JavaScript chunk before it can render. During that download, the full SplashScreen (logo + pulsing dots) flashes — making transitions feel slow and jarring.

## Solution

Two changes that together eliminate the perceived delay:

### 1. Preload all core navigation pages at idle time
Right now only Dashboard is preloaded during idle. Extend this to preload **all 5 bottom-nav pages** (Dashboard, Check-in, Progress, Get Help, Profile) plus the frequently visited Tools and Journal pages. This means by the time the user taps a nav item, the chunk is already cached.

```
requestIdleCallback → preload Dashboard, CheckIn, Progress, GetHelp, Profile, Journal, TherapeuticTools
```

### 2. Replace the heavy SplashScreen fallback with a lightweight shimmer
Instead of the full-screen logo animation while a chunk loads, show a minimal skeleton placeholder (a simple centered spinner or fade). This way, even if a chunk hasn't finished preloading, the transition feels instant rather than showing a branded loading screen.

## Files to change

| File | Change |
|------|--------|
| `src/App.tsx` | Expand the `requestIdleCallback` block to preload all core pages; replace `PageLoader` with a lightweight spinner instead of `SplashScreen` |

## Expected result
- Tapping between bottom-nav sections is near-instant (chunks already cached)
- If a chunk isn't ready yet, a subtle spinner shows instead of the full splash screen
- No changes to page content or functionality

