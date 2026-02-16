

# Complete Growth Monitoring Upgrade

Six upgrades to the Growth page, all building on existing infrastructure.

---

## 1. Pattern Insights Section

Wire up the existing `src/lib/patternAnalysis.ts` engine (currently unused) to a new `PatternInsights` component on the Growth page.

**What it shows:**
- Best/worst day of the week (e.g., "Your mood is highest on Saturdays")
- Weekend vs weekday comparison
- Stress-mood correlation strength
- Stress triggers (feelings associated with high stress)
- Preferred check-in time

Rendered as insight cards with icons (Lightbulb, Calendar, Brain).

**Changes:**
- `src/hooks/useGrowthData.ts` -- pass raw check-in data through `analyzePatterns()` and `generateInsightsFromPatterns()`, return `patterns` and `insights` in the result
- New file: `src/components/growth/PatternInsights.tsx` -- renders insight strings as styled cards
- `src/pages/Growth.tsx` -- add `<PatternInsights>` section after EmotionalTimeline

---

## 2. Time Range Selector (7 / 30 / 90 days)

Add a segmented toggle at the top of the Growth page to switch between 7, 30, and 90 day views.

**Changes:**
- `src/pages/Growth.tsx` -- add `dateRange` state (default 30), render a toggle group (7d / 30d / 90d)
- `src/hooks/useGrowthData.ts` -- accept `days` parameter, include it in the queryKey, change the `subDays` calculation accordingly. For 90 days, the query fetches up to 90 days of check-ins
- `src/components/growth/EmotionalTimeline.tsx` -- update chart title to reflect selected range (e.g., "7-Day Mood Trend")

---

## 3. Feeling Tag Breakdown

Add a horizontal bar chart showing the top 5-8 recurring feeling tags with their counts.

**Changes:**
- `src/hooks/useGrowthData.ts` -- already computes `tagCounts`; return full sorted tag list (top 8) as `tagBreakdown: { tag: string; count: number }[]`
- New file: `src/components/growth/FeelingTagBreakdown.tsx` -- renders a `BarChart` (recharts) with horizontal bars showing tag names and frequencies
- `src/pages/Growth.tsx` -- add `<FeelingTagBreakdown>` after PatternInsights

---

## 4. Sprint Integration

Show how the user's mood changed during/after the Stability Sprint.

**Changes:**
- `src/hooks/useGrowthData.ts` -- query `stability_sprint_progress` and `profiles.stability_sprint_started_at`; compute `sprintMoodDelta` (average mood during sprint week vs week before)
- New file: `src/components/growth/SprintImpact.tsx` -- a card showing "Your mood improved by X during your 7-Day Reset" (or "Sprint not started yet" with a CTA)
- `src/pages/Growth.tsx` -- add `<SprintImpact>` section

---

## 5. Milestone Celebrations

Trigger confetti and show a celebratory badge when users hit key milestones.

**Milestones checked:**
- 7-day check-in streak
- 30 total check-ins
- First calm week (7 days without a spiral)
- Sprint completed

**Changes:**
- New file: `src/components/growth/MilestoneCelebration.tsx` -- checks milestones against growth data, renders unlocked milestone badges with icons (Trophy, Star, Shield). On first view of a new milestone, fires `canvas-confetti` (already installed)
- `src/hooks/useGrowthData.ts` -- return `currentStreak` (not just longest) and `sprintCompleted` boolean
- `src/pages/Growth.tsx` -- add `<MilestoneCelebration>` at the top of the page (after stats)
- Uses `localStorage` key `growth-milestones-seen` to track which milestones have already triggered confetti

---

## 6. Downloadable Progress Report

Integrate the existing `ProgressReportGenerator` component (already built at `src/components/reports/ProgressReportGenerator.tsx`) into the Growth page. It already supports 7/14/30/90 day ranges and PDF export via html2canvas + jsPDF.

**Changes:**
- `src/pages/Growth.tsx` -- import and render `<ProgressReportGenerator>` at the bottom of the page
- No new files needed; the component and its `useProgressReport` hook are already fully functional

---

## Technical Summary

| Upgrade | New Files | Modified Files |
|---------|-----------|----------------|
| Pattern Insights | `PatternInsights.tsx` | `useGrowthData.ts`, `Growth.tsx` |
| Time Range | none | `Growth.tsx`, `useGrowthData.ts`, `EmotionalTimeline.tsx` |
| Tag Breakdown | `FeelingTagBreakdown.tsx` | `useGrowthData.ts`, `Growth.tsx` |
| Sprint Impact | `SprintImpact.tsx` | `useGrowthData.ts`, `Growth.tsx` |
| Milestones | `MilestoneCelebration.tsx` | `useGrowthData.ts`, `Growth.tsx` |
| Report | none | `Growth.tsx` |

No database changes required -- all data already exists in `check_ins`, `spiral_sessions`, `stability_sprint_progress`, and `profiles` tables.

