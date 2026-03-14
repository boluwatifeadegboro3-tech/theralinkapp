
## Two problems to fix

### Problem 1 — Peer Circles card not rendering correctly
`PeerCirclesCard` applies `md:col-span-2 lg:col-span-2` as a className **on the `<Card>` element itself**, but grid column spans must sit on a direct child of the grid container. Since `DashboardMainGrid` renders `<PeerCirclesCard>` directly inside the grid `<div>`, the Card's own className receives the span — but Tailwind's col-span only works on grid items (direct children). The fix: wrap `<PeerCirclesCard>` in a `<div className="md:col-span-2 lg:col-span-2">` inside `DashboardMainGrid`, and remove the span from inside `PeerCirclesCard` itself.

### Problem 2 — Dashboard too packed / duplicate weekly sections
There are two near-identical weekly summary widgets visible simultaneously:
- `WeeklySummaryCard` → "This week at a glance" (mood avg, stress avg, best day)
- `WeeklyProgressSummary` inside `DashboardInsightsRow` → "Your Week at a Glance" (same data + modules + heatmap)

**Fix**: Remove `WeeklySummaryCard` from `Dashboard.tsx` — `WeeklyProgressSummary` inside `DashboardInsightsRow` is richer (has the heatmap, modules count, and trend comparison) so it should be the single source.

Additionally the dashboard has a very dense section stack in the middle. Tighten it by applying conditional smart visibility more strictly:
- `DailyWellnessGoals` + `MoodGoalTracker` grid: only show when `checkIns.length >= 1` (currently always visible)
- `WeeklyChallengeCard`: already gated by `showWeeklyChallenge`, keep
- Move `QuickActionHub` higher (before Therapist section) so the most actionable item is less buried
- Remove the redundant `mb-6` wrapper around `TherapistConnectionBanner` that adds an always-present gap even when the banner isn't shown

### Files to change
1. **`src/pages/Dashboard.tsx`** — remove `<WeeklySummaryCard>` import and usage; add `checkIns.length >= 1` guard on wellness goals grid
2. **`src/components/dashboard/DashboardMainGrid.tsx`** — wrap `<PeerCirclesCard>` in a `<div className="md:col-span-2 lg:col-span-2">` so the span applies to the grid item, not the card
3. **`src/components/dashboard/PeerCirclesCard.tsx`** — remove the `md:col-span-2 lg:col-span-2` from the Card's className (it belongs on the wrapper)

### Layout result after fix
```text
DashboardMainGrid grid (3-col desktop):
┌─────────────────┬──────────────────────────────┐
│ Daily Check-In  │  7-Day Trend Chart (col-span-2)│
├─────────────────┼──────────────────────────────┤
│ Guided Tracks   │  Peer Circles  (col-span-2)   │
├─────────────────┴──────────────────────────────┤
│         Achievements (col-span-3)              │
└────────────────────────────────────────────────┘
```
