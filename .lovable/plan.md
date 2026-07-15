## Goal
Eliminate horizontal overflow and viewport clipping across every screen (onboarding, dashboard, modals, sheets, settings, therapist portal, moments). Guarantee edge-to-edge responsive fit on iPhone SE (375px) through large Android, with proper iOS/Android safe-area handling.

## Root causes to fix

From the uploaded screenshots and codebase scan, the recurring issues are:

1. **AppTour modal** (`src/components/onboarding/AppTour.tsx`) — the dialog uses `max-w-sm` + `p-4` but its inner card lacks `mx-auto` centering constraint against safe area; on 393px it's bleeding right (visible `>` arrow clipped in IMG_5725).
2. **Bottom nav overflow** — IMG_5726 shows a 5th tab ("P…") clipped off-screen. The nav row isn't constrained to `overflow-hidden` with equal `flex-1` items inside a safe-area padded container.
3. **Dashboard action grid** (`Find a Therapist`, `Support Circles`, `Toolkit`, `Library`) — cards extend past the right edge because the parent grid uses a fixed `gap` + `px` that overflows on narrow widths.
4. **Global horizontal overflow** — no `overflow-x-hidden` guard on `<html>/<body>`; long words, wide tables, and inline SVGs can push layouts.
5. **Safe-area insets** — only `AppScrollContainer` applies `env(safe-area-inset-left/right)`. Fixed elements (bottom nav, FAB, modals, crisis link, moment chrome) need `env(safe-area-inset-bottom/top)` too.
6. **Typography** — display serif headings (`Good morning,`) use fixed `text-4xl+` without a `clamp()` scale, causing single words to overflow on 320–360px devices.

## Plan

### 1. Global overflow + safe-area foundation
- `src/index.css`: add
  - `html, body { overflow-x: hidden; overscroll-behavior-x: none; }`
  - `:root { --safe-top: env(safe-area-inset-top); --safe-bottom: env(safe-area-inset-bottom); --safe-left: env(safe-area-inset-left); --safe-right: env(safe-area-inset-right); }`
  - Utility classes: `.px-safe`, `.pb-safe`, `.pt-safe` that combine base padding with safe-area env vars.
- `index.html`: ensure `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />` (add `viewport-fit=cover` if missing).

### 2. Shared responsive primitives
- New `src/components/layout/SafeArea.tsx` — wrapper applying top/bottom/left/right safe-area padding via CSS vars.
- New `src/components/layout/ResponsiveContainer.tsx` — enforces `w-full max-w-[100vw] px-4 sm:px-6 mx-auto` and clips overflow.
- Tailwind config: add `screens: { xs: '375px' }` and a `clamp`-based `fluid-*` font size scale for display headings.

### 3. Bottom navigation (fixes clipped 5th tab in IMG_5726)
- Locate the bottom nav component (search `bottom-nav-height`, `BottomNav`).
- Rewrite items row: `flex w-full` + each item `flex-1 min-w-0` + `overflow-hidden` on the row.
- Labels: `truncate text-[10px]` with `text-center`.
- Container: `pb-[env(safe-area-inset-bottom)] px-[env(safe-area-inset-left)]`.
- If 5 tabs still crowd, drop icon-only mode below 360px via `xs:` breakpoint.

### 4. AppTour modal (fixes clipped card + `>` arrow in IMG_5725)
- Change outer wrapper from `p-4` to `p-4 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]`.
- Inner card: `w-full max-w-[min(24rem,calc(100vw-2rem))]` instead of `max-w-sm`.
- Body text: replace `text-lg`/`text-sm` with fluid scale; ensure `break-words`.

### 5. Dashboard action-card grid (fixes right-clipped cards in IMG_5726)
- Grid: `grid grid-cols-2 gap-3 px-4` with `w-full max-w-full`.
- Cards: `min-w-0 w-full` to allow flex/grid children to shrink.
- Card titles use `text-base sm:text-lg` and `break-words`.

### 6. Landing / hero / onboarding headings
- Replace fixed `text-4xl md:text-5xl lg:text-6xl` with `text-[clamp(1.75rem,7vw,3rem)]` for headline serif copy.
- Ensure hero images use `max-w-full h-auto object-contain`.

### 7. Moments, Reflect, Sit, Emergency, Progress, Settings, Library, Therapist portal
- Wrap top-level containers in `ResponsiveContainer` OR add `w-full max-w-full overflow-x-hidden px-4`.
- Replace hardcoded widths (`w-[420px]`, `min-w-[600px]`) with responsive `w-full max-w-[420px] mx-auto`.
- Long horizontal filter rows (tags, chips): wrap `flex-wrap` OR make horizontal scroll opt-in with `overflow-x-auto snap-x` inside a container that itself doesn't overflow the page.

### 8. Modals / bottom sheets / dialogs
- Audit shadcn `Dialog`, `Sheet`, `Drawer` usages: enforce `max-w-[calc(100vw-2rem)]` on Dialog `content` variants globally by editing `src/components/ui/dialog.tsx` DialogContent classes.
- Sheet side="bottom": add `pb-[env(safe-area-inset-bottom)]` and `max-h-[calc(100dvh-2rem)]`.

### 9. Images and media
- Global rule via `index.css`: `img, video, svg, canvas { max-width: 100%; height: auto; }`.

### 10. Verification pass
- Playwright script under `/tmp/browser/viewport/` iterating a route list at three widths (320, 375, 393, 414) and asserting `document.documentElement.scrollWidth <= innerWidth` for each. Screenshot each. Log any offenders and fix in a follow-up pass.

## Technical notes
- Do NOT change business logic, data fetching, or route structure.
- All fixes are CSS/layout in `src/index.css`, `tailwind.config.ts`, `index.html`, shared layout components, and touched page/component class lists.
- Keep desktop (`lg+`) layouts unchanged — changes gated to mobile/tablet breakpoints where feasible.
- Preserve existing design tokens (Forest Green, 0.75rem radius, Notion+Stripe minimal).

## Deliverable order
1. Global CSS + tailwind + viewport meta (foundation).
2. Bottom nav + AppTour + Dashboard grid (visible bugs in screenshots).
3. Dialog/Sheet primitives.
4. Sweep remaining pages using Playwright audit.
5. Final Playwright verification at 320/375/393/414 widths.
