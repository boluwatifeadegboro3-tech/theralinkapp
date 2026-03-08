
## Audit Findings

After a thorough read of the whole codebase — dashboard, onboarding, therapist console, and supporting components — here is what still needs work:

### Issues Found

**1. Activity page: Mood scale mismatch (Active Bug)**
`Activity.tsx` line 12 uses `MOOD_EMOJI = ['', '😢', '😟', '😐', '🙂', '😊']` (5-point scale) but the rest of the app stores `mood_int` on a **1–10 scale** (check-ins store 1-10, InsightDashboard reads 1-10, MoodGoalTracker targets 3-10). The Activity feed card shows "Mood 7/5" which makes no sense. The emoji array needs to cover 1-10 values.

**2. WelcomeBackModal: broken navigation link**
Line 51 in `WelcomeBackModal.tsx` routes to `/calm` which does not exist. The route should be `/emergency-calm`.

**3. Dashboard: QuickActionHub is hidden when already checked in today**
`Dashboard.tsx` line 277 only renders `<QuickActionHub />` when `!todayCheckedIn`. But QuickActionHub isn't just a check-in prompt — it contains mood-based quick links (Anxious, Stressed, Sad, Spiraling). Users who have already checked in today lose access to those links entirely. It should always be visible (or at least not gated by check-in status).

**4. DailyWellnessGoals: "Read daily quote" goal never completes during same-session**
The `useDailyGoals` hook reads from `localStorage` for the `quote_read` goal. `DailyQuote.tsx` sets the localStorage flag after a 3-second delay — but the `useDailyGoals` query has `staleTime: 30_000` and doesn't watch localStorage changes reactively. So if a user scrolls to the quote, waits 3 seconds, then looks at the wellness goal card, it still shows incomplete until the next 30s refetch. Fix: add `refetchInterval: 60_000` or invalidate the query after the quote timer fires.

**5. AppTour targets `nav-thera` and `nav-skills` which don't match actual nav IDs**
`AppTour.tsx` tour steps reference `targetId: 'nav-thera'` and `targetId: 'nav-skills'`, but `MobileBottomNav.tsx` only sets `navId: 'nav-skills'` for the growth link. There is no `nav-thera` ID anywhere in the codebase. The tour tooltip for "Talk to Thera" will have no target element and fall back to a center-screen position.

### Fix Plan

**File: `src/pages/Activity.tsx`**
- Replace the 5-item `MOOD_EMOJI` array with a 10-item version keyed by integer index (1–10), and fix display label from "Mood X/5" to "Mood X/10".

**File: `src/components/dashboard/WelcomeBackModal.tsx`**
- Change `navigate('/calm')` → `navigate('/emergency-calm')` on line 51.

**File: `src/pages/Dashboard.tsx`**
- Remove the `!todayCheckedIn &&` gate around `<QuickActionHub />` so it always renders. The card already has its own dismiss button so users retain control.

**File: `src/components/dashboard/DailyQuote.tsx`** + **`src/hooks/useDailyGoals.ts`**
- After the 3-second timer fires in `DailyQuote`, dispatch a custom event (e.g. `daily-goals-refresh`) that the `useDailyGoals` hook listens to via a `window.addEventListener`, triggering a `refetch()`. This makes the wellness goal card update reactively.

**File: `src/components/onboarding/AppTour.tsx`**
- Remove the `nav-thera` step entirely (there is no nav item with that ID — Thera is accessible from `/support-chat`, not the bottom nav).
- Fix `nav-skills` → confirm it matches the bottom nav's rendered `id`. The nav growth link sets `navId: 'nav-skills'` → keep that step.
- Add a replacement step targeting `id="quote"` which exists on the dashboard.

### Summary Table

| # | File | Issue | Severity |
|---|---|---|---|
| 1 | `Activity.tsx` | Mood displayed as X/5 when scale is 1-10 | High |
| 2 | `WelcomeBackModal.tsx` | `/calm` route doesn't exist | Medium |
| 3 | `Dashboard.tsx` | QuickActionHub hidden after check-in | Medium |
| 4 | `DailyQuote.tsx` + `useDailyGoals.ts` | Quote goal never updates reactively | Low |
| 5 | `AppTour.tsx` | `nav-thera` ID doesn't exist anywhere | Low |
