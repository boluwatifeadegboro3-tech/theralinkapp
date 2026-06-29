## Goal

Make Theralink feel like a native mobile app and eliminate scroll hangs. Two shipping batches: navigation/scroll fixes, then native-feel polish.

---

## Part A — Scroll performance (kill the hang)

**1. Single top-level scroll container (iOS fix)**
- `src/components/layout/AppScrollContainer.tsx` already exists. Audit `src/App.tsx`, `src/index.css`, and route layouts for double-nested `overflow-y: auto` / `overflow: hidden` on ancestors of `#app-scroll`. Remove redundant ones so iOS only has ONE scrolling element.
- Update `index.css` `html, body, #root` to `overflow: hidden; height: 100dvh` and let `AppScrollContainer` own scroll.

**2. Scroll container CSS upgrade**
- In `AppScrollContainer.tsx`: add `will-change: transform`, `overscroll-behavior: contain`, keep `-webkit-overflow-scrolling: touch` (already there), `transform: translateZ(0)` for compositor layer.

**3. Passive listeners audit**
- `useAppScroll.ts` already passes `{ passive: true }`. Grep for any other `addEventListener('scroll'` / `addEventListener('touchmove'` and convert to passive.

**4. Pause animations during scroll**
- Add `useIsScrolling()` hook (toggles a `data-scrolling="true"` attribute on `<html>` 150ms after last scroll event from the app scroll container).
- In `index.css` add:
  ```css
  html[data-scrolling="true"] .anim-pulse,
  html[data-scrolling="true"] .anim-flicker,
  html[data-scrolling="true"] .anim-breath { animation-play-state: paused; }
  ```
- Tag the orb / candle / breath circle components with those classes.

**5. Card containment + shadow cleanup**
- Add a `.card-contain { contain: layout style; }` utility and apply to repeating cards (`JournalCard`, `CheckinCard`, history items, therapist cards).
- Replace `box-shadow` on animated elements (`YourPathTodayCard`, `TheralinkNoticeCard`, hover lifts) with `filter: drop-shadow()` or remove on scroll-heavy lists.

**6. Lazy images**
- Sweep `<img>` in `TherapistMarketplace`, `History`, `Library`, `Companions`, profile avatars: add `loading="lazy"` and `decoding="async"`.

**7. Virtualise long lists**
- Install `@tanstack/react-virtual`.
- Virtualise: `History` timeline, `TherapistMarketplace` results, therapist `ClientList`, journal/check-in history feeds. Threshold: only when list length > 20.

---

## Part B — Back-button consistency

**1. Standardise on `SmartBackButton`**
- `useSmartBack` + `SmartBackButton` already exist. Audit every screen's header and replace any `navigate('/dashboard')`, `navigate('/home')`, hardcoded `<Link to="/...">` back arrows with `<SmartBackButton />`.
- Ensure every non-root screen renders it top-left (Moments, Reflect, Memory, SkillLibrary, Companions, Settings sub-pages, EmergencyCalm, EveningRitual, Tools, TherapistMarketplace detail, all wizard pages).

**2. Hardware back / modal interception**
- New hook `useBackDismiss(open, onDismiss)` that pushes a history state when modal/sheet opens and listens for `popstate` to call `onDismiss` instead of navigating.
- Wire into: spiral modal, AI chat insights panel, bottom sheets, dialogs, Moments overlays, AddToHomeScreen banner.

**3. Moments screens**
- Six Moments (`/moments/*`) and `EmergencyCalm`: close button calls `useSmartBack` with fallback `/dashboard`. Confirm hardware back leaves via same path.

**4. Check-in flow internal steps**
- `CheckInFlow.tsx`: maintain `step` state; the header back button decrements step until step 1, then calls `goBack()` and autosaves draft. Push synthetic history entries per step so hardware back mirrors it.

**5. Thera AI**
- `SupportChat` back must use SmartBack (not reset to home).

**6. Slide transitions**
- Extend the existing `RouteTransition` to detect direction (forward vs back). Track navigation `action` (`PUSH` vs `POP`) via `useNavigationType`. On POP animate outgoing → right, incoming ← left. Forward keeps current fade-up.

---

## Part C — Native-app feel

**1. index.html meta**
- Add `mobile-web-app-capable`, confirm `apple-mobile-web-app-capable`, set `apple-mobile-web-app-status-bar-style="default"`, set `theme-color="#f7f4ef"` (currently forest), update viewport to include `viewport-fit=cover`.

**2. Safe-area insets**
- `index.css`: apply `env(safe-area-inset-*)` padding to `AppScrollContainer`, `MobileBottomNav` (bottom inset), and any fixed headers (top inset).

**3. Code splitting**
- Convert route imports in `src/App.tsx` to `React.lazy` + `Suspense` fallback = existing `SplashScreen` / `PageLoader`. Group therapist routes separately from client routes so a client never downloads therapist bundles.
- Add `<link rel="modulepreload">` warmups for `/check-in` and `/moments` after dashboard mounts (using `requestIdleCallback`).

**4. Fonts**
- Fonts already use `display=swap` via Google CSS. Verify and add `font-display: swap` to any locally declared `@font-face`.

**5. Caching headers**
- `public/_headers` already aggressive for hashed assets. Confirm fonts and images covered; no change needed beyond audit.

**6. Tap latency**
- `index.css`: add global `button, a, [role="button"], input, select, textarea { touch-action: manipulation; }`.
- Add a `.tap-press` utility (`active:scale-[0.97] active:opacity-90 transition-transform duration-100`) and apply to primary CTAs.

**7. Manifest**
- Update `public/manifest.json`: switch `background_color` already `#f7f4ef`; switch `theme_color` to `#f7f4ef`. Add 192x192 icon entry if missing.

**8. Add to Home Screen banner**
- New `src/components/pwa/AddToHomeBanner.tsx`:
  - Show when: ≥2 visits (counter in `localStorage`), not standalone, not dismissed in last 30 days.
  - Android/Chrome: listen for `beforeinstallprompt`, fire `prompt()` on tap.
  - iOS Safari: show inline instructions with Share icon SVG.
  - Cream background, sage text, forest icon, dismiss × stores `tl_a2hs_dismissed_at`.
  - Mounted in `App.tsx`, positioned above `MobileBottomNav`.

---

## Tech notes

- New files: `src/hooks/useIsScrolling.ts`, `src/hooks/useBackDismiss.ts`, `src/components/pwa/AddToHomeBanner.tsx`, virtualised list wrappers as needed.
- New dep: `@tanstack/react-virtual`.
- Edits: `index.html`, `index.css`, `App.tsx`, `AppScrollContainer.tsx`, `MobileBottomNav.tsx`, `RouteTransition`, `CheckInFlow.tsx`, `SupportChat`, all Moments pages, `History`, `TherapistMarketplace`, `manifest.json`, every screen header with a back button.
- No backend/schema changes.

---

## Out of scope

- Native iOS/Android packaging (Capacitor) — web only.
- Changing brand colors, copy, or feature behavior beyond what's listed.
