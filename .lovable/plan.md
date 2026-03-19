
## Dashboard Restructure — New Order + Insights Compartment

### What changes

**Dashboard.tsx — main scroll order (7 cards):**
1. `DailyQuote` — daily inspiration
2. `WeeklyCheckinPrompt` — weekly progress check-in
3. `DailyWellnessGoals` — today's wellness goals
4. New inline "Try a 2-Minute Reset" card — a simple standalone card linking to `/emergency-calm` (extracted from TodayFocusCard logic, always visible)
5. `ContinueTrackCard` — continue your journey (keep existing conditional logic)
6. `SpiralHistoryCard` — 7 days reset (already exists, remove its `hasSpiralRecently` gate so it always shows, or relabel it appropriately)
7. `TodaysPractice` — today's practice (this component exists but was never on the dashboard)

**Remove from Dashboard.tsx:**
- `TodayFocusCard` (its useful states are now spread across the explicit list above)
- `QuickActionHub` (per previous plan, already removed)
- `SpiralFollowUpHandler` "How did that go?" card — removed entirely as requested
- `WeeklyCheckinPrompt` moved up into the main list
- `WelcomeBackModal` — keep as a modal (no layout impact)

**New "Insights" collapsible compartment (replaces current "Explore" accordion):**
- Renamed to "Insights & Assessments" or similar
- Contains these 5 items stacked vertically:
  1. `WeeklyProgressSummary` ("Your week at a glance") — needs `checkIns`, `previousWeekCheckIns`, `modulesCompletedThisWeek`, `modulesCompletedLastWeek` props
  2. `FocusAreas` ("Your focus area") — needs `userContext`
  3. `DailyCheckInCard` ("Daily check-in") — needs `todayCheckedIn`, `hasRiskFlag`
  4. `TrendChart` ("7 day trend") — needs `checkIns`, `previousWeekCheckIns`
  5. `AssessmentCard` ("Clinical assessment")

### Files to change
- `src/pages/Dashboard.tsx` — restructure main body, move components, add "2-min reset" card inline, remove `SpiralFollowUpHandler`

### New standalone "2-minute reset" card
A simple card (no new component file needed — inline JSX in Dashboard.tsx):
```tsx
<Card className="bg-primary/5 border-transparent">
  <CardContent className="p-4 flex items-center justify-between gap-4">
    <div className="flex items-center gap-3">
      <Wind className="h-5 w-5 text-primary" />
      <div>
        <p className="font-semibold text-sm">Try a 2-minute reset</p>
        <p className="text-xs text-muted-foreground">A short breathing exercise to shift your state.</p>
      </div>
    </div>
    <Button size="sm" asChild>
      <Link to="/emergency-calm">Start</Link>
    </Button>
  </CardContent>
</Card>
```

### SpiralHistoryCard visibility
`SpiralHistoryCard` will be shown always (not gated by `hasSpiralRecently`) since it's explicitly requested as item 6 in the main list. If the user has no spiral sessions it renders nothing (the component handles that gracefully).

### Props already available in Dashboard.tsx
All the data needed for the Insights compartment (`checkIns`, `previousWeekCheckIns`, `modulesCompletedThisWeek/LastWeek`, `userContext`, `todayCheckedIn`, `hasRiskFlag`) is already calculated in `Dashboard.tsx` — no new data fetching needed.

### Only 1 file changes
`src/pages/Dashboard.tsx` — all the components already exist, just re-arranged and re-wired.
