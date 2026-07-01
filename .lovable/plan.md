## Goal

Fix four rough edges: account-deletion lands on a blank screen, the Thera chat empty state "expands" oddly when typing, opening a feature feels jumpy, and returning to the dashboard re-flashes Today's Focus.

## 1. Deleted account → sign-up, never blank

`src/components/settings/DangerZone.tsx` currently `navigate('/auth')` after `signOut()`. Two problems: the route it lands on defaults to login (not sign up), and the sign-out/route race can render a blank frame first.

- After a successful `self-delete-account` invoke: clear local caches (`sessionStorage.removeItem('theralink:active_checkin_plan')`, react-query `queryClient.clear()`), then `window.location.replace('/auth?mode=signup')`. A hard replace guarantees a clean mount, no blank flash from stale auth state.

## 2. Thera chat input "expanding" (screenshot)

`SupportChatContainer` uses `justify-center` on the empty state, so when the on-screen keyboard shrinks the visual viewport, the greeting stays centered and a huge blank band appears above the composer.

- Change the empty state wrapper to `justify-start pt-16` (or `pt-24`) so the greeting anchors near the top and the composer sits naturally above the keyboard.
- Remove `min-h-[260px]` so the empty state hugs its content.

## 3. Opening a feature — no white/unstyled flash

`RouteTransition` in `src/App.tsx` already uses `AnimatePresence mode="wait"`. Two small hardening steps:

- In `src/index.css`, ensure `.route-frame { min-height: 100dvh; background: #f7f4ef; }` so every incoming screen has the cream background painted before its own styles resolve — no flash of white.
- Add a tiny global tap-feedback utility in `index.css`:
  ```css
  .tap { transition: transform 60ms ease-out; }
  .tap:active { transform: scale(0.97); }
  ```
  Apply `className="tap"` to the primary tappable surfaces the user actually touches: Moment tiles (`MomentsGrid` buttons), `YourPathTodayCard` step buttons, `BetweenSessionGrid` cards, `EmergencyRegulationButton` inline, and the Thera opener/notice CTAs. No behavior change, just perceived responsiveness.
- Replace the `SupportChat` full-screen `animate-pulse` loading block with a plain cream shell (`<div className="h-[100dvh] bg-background" />`) so cold-loads never show the "Loading..." text mid-transition.

## 4. Dashboard cards don't re-flash on back-nav (priority)

Root cause: `useTodaysDailyFocus` re-runs its full load (setting `loading=true`, awaiting Supabase select, possibly invoking the edge function) on every Dashboard mount, and `useDashboardData` has `refetchOnMount: true`. So popping back from a Moment or Thera re-shows the "Shaping today for you…" header for a beat.

### 4a. Persistent, silent Today's Focus cache

Rework `src/hooks/useTodaysDailyFocus.ts`:

- Introduce a module-level cache map keyed by `${userId}:${localDate}` holding `{ focus, fetchedAt }`. Also mirror the latest entry to `localStorage` under `theralink:todays-focus:v1` so a fresh tab boot also hydrates instantly.
- On mount: synchronously read cache → if a hit exists for today, return it with `loading=false` immediately. Never flip `loading` to true when a cached focus is present.
- Only hit the network when: (a) no cache for today, (b) `updatedAt` from `useFocusAreas` is newer than the cache's `fetchedAt`, or (c) an event handler receives `theralink:checkin-saved` / `journal-saved` / `reflection-saved` / `life-context-saved`.
- Background refreshes never clear the current `focus`. When new data arrives, replace in place; the card cross-fades via its existing `AnimatePresence`.
- Midnight tick already exists — on rollover, drop today's cache entry and reload.

### 4b. React Query — no refetch on plain back-nav

In `src/hooks/useDashboardData.ts`: bump `staleTime` to `5 * 60 * 1000`, set `refetchOnMount: false`, keep `refetchOnWindowFocus: true`. Combined with react-query's built-in placeholder behavior, back-navigating to `/dashboard` shows the previous data instantly with no spinner.

### 4c. Dashboard scroll restoration

`RouteTransition` currently has no scroll memory. Add a small `useScrollRestoration` hook (or inline effect in `AppScrollContainer`) that:

- On `beforeunload`/unmount, writes `scrollTop` to `sessionStorage` keyed by `pathname`.
- On mount with `navigationType === 'POP'`, restores it (via `requestAnimationFrame` after content paints). On PUSH, resets to 0.

Scope this to the main dashboard scroll container id `main-content` so we don't over-engineer per-page state.

## Files touched

- `src/components/settings/DangerZone.tsx` — hard redirect to `/auth?mode=signup`, clear caches.
- `src/components/support/SupportChatContainer.tsx` — anchor empty state to top, drop min-height.
- `src/pages/SupportChat.tsx` — replace pulse loader with cream shell.
- `src/index.css` — `.route-frame` cream background rule + `.tap` active-scale utility.
- `src/components/dashboard/MomentsGrid.tsx`, `YourPathTodayCard.tsx`, `BetweenSessionGrid.tsx`, `TheraOpenerCard.tsx`, `TheralinkNoticeCard.tsx`, `emergency/EmergencyRegulationButton.tsx` — add `tap` class to primary tappable surfaces.
- `src/hooks/useTodaysDailyFocus.ts` — module cache + localStorage hydration + silent refresh.
- `src/hooks/useDashboardData.ts` — `staleTime` 5m, `refetchOnMount: false`.
- `src/hooks/useAppScroll.ts` (or a new `useScrollRestoration.ts` mounted in `AppScrollContainer`) — POP-aware scroll restore for `main-content`.

## Out of scope

No edge-function changes, no schema changes, no changes to the check-in flow or ResumeCheckInBanner, no design overhaul of any card.

## Verification

- Delete a test account → lands on `/auth?mode=signup` with the "Create your account" heading, no blank frame.
- Focus the Thera input on mobile → composer stays put; no big blank band between top and input.
- Dashboard → tap a Moment → back. Today's Focus, Notice, Moments grid show instantly with no shimmer or "Shaping…" text. Scroll position preserved.
- Repeat with Thera AI and check-in flow.
