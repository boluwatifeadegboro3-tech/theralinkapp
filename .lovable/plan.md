
## Three focused changes

### Overview of what needs to change

1. **Dashboard hero** — more breathing room between greeting and Today's Focus
2. **"Guided exercises" tile** — rename to "Therapeutic Tools" and route to a dedicated page (not `/progress`)
3. **Progress page (`/progress`)** — full rebuild: no accordion, no therapeutic tools section, 6 stacked clinical sections as a report

---

### Change 1 — Dashboard hero spacing

In `src/pages/Dashboard.tsx`, add spacing between the greeting block and the Today's Focus block. Currently `mb-3` on the greeting div and `mb-3` on the focus block — increase the gap:

```tsx
{/* Greeting block */}
<div className="mt-1 mb-5 ...">  {/* mb-3 → mb-5 */}

{/* Today's focus */}
<div className="mb-3 mt-1 ...">  {/* add mt-1 separator */}
```

Also add a thin separator rule or just `pt-4` above Today's Focus label to create clear visual breathing room.

### Change 2 — Support tiles: rename + reroute

In `SUPPORT_TILES` array (`src/pages/Dashboard.tsx`):

```tsx
{
  id: 'tools',
  icon: <Wrench className="h-5 w-5" />,
  label: 'Therapeutic Tools',        // was "Guided exercises"
  description: 'Evidence-based therapy exercises',
  to: '/tools',                      // was '/progress'
},
```

Add a new route `/tools` in `src/App.tsx` pointing to a new `TherapeuticTools` page (or simply the existing `AllToolsHub` wrapper). This way therapeutic tools are completely separate from Progress.

### Change 3 — Progress page full rebuild (`src/pages/Progress.tsx`)

**Remove**: Accordion, `AllToolsHub` section entirely.

**Replace with**: 6 vertically stacked clinical sections. The page already has all the data via `useDashboardData` and can import `useGrowthData`. The sections answer "Is this client actually improving between sessions?"

**New structure:**

```
Section 1 — Overview snapshot
  4 summary pills: Emotional stability (trend label), Check-in consistency (X/7 days),
  Reflection completion (% with text), Last activity (X days ago)
  → Uses: moodTrend, checkIns, todayCheckedIn

Section 2 — Emotional trends  
  Existing TrendChart component (mood + stress line chart) — already built
  Time filter: 7d / 30d / 90d toggle
  → Uses: TrendChart with checkIns

Section 3 — Engagement
  3 metric cards: Check-ins completed, Exercises completed (from skill_practice_log or tool usage), Reflections written
  → Uses: checkIns.length, journalEntries count, practice count

Section 4 — Patterns & insights
  Existing PatternInsights component — already built  
  Shows: time-of-day patterns, common emotion tags, triggers
  → Uses: PatternInsights with checkIns

Section 5 — Session preparation
  Topics mentioned often (from feeling_tags top 5), Recurring patterns from patternAnalysis
  Framed as: "For your next session" — clinical language
  → Uses: tagBreakdown from useGrowthData, patterns

Section 6 — What helps most
  If skill_practice_log data exists: show which tools used + mood delta before/after if available
  Fallback: "Start using therapeutic exercises to see what helps you most"
  → Simple card list with tool name + usage count
```

**Files to change:**
- `src/pages/Progress.tsx` — full rebuild (no accordion, new 6-section layout)
- `src/pages/Dashboard.tsx` — spacing fix + tile rename/reroute
- `src/App.tsx` — add `/tools` route pointing to a new wrapper page
- `src/pages/TherapeuticTools.tsx` — NEW: simple page wrapping `AllToolsHub` with back nav header

**The `/tools` page is simple:**
```tsx
export default function TherapeuticTools() {
  return (
    <div className="min-h-screen bg-background pb-28">
      <header>← back | Therapeutic Tools</header>
      <main><AllToolsHub /></main>
      <MobileBottomNav />
    </div>
  );
}
```

### Data sourcing for Progress page

The Progress page already imports `useDashboardData` (has checkIns, previousWeekCheckIns). Add `useGrowthData(30)` to get `tagBreakdown`, `patterns`, `insights`, `moodChartData`. Import existing components: `TrendChart`, `PatternInsights`, `WeeklyProgressSummary`, `AIInsightsPanel`.

### What NOT to include in Progress
- No Therapeutic Tools section
- No Daily check-in form (just the stat)
- No Wellness Goals (that's action, not reporting)
- No Saved Favourites
- No accordion

### Files changed summary
| File | Change |
|------|--------|
| `src/pages/Dashboard.tsx` | Hero spacing, tile rename+reroute |
| `src/pages/Progress.tsx` | Full rebuild — 6 clinical sections, no accordion |
| `src/pages/TherapeuticTools.tsx` | New — AllToolsHub wrapper page |
| `src/App.tsx` | Add `/tools` route |
