
## Adjust the Progress Page — Recommended Restructure

### Current problem
The Progress page (`/progress`) has its own independent layout that doesn't align with the dashboard restructure. It still uses the heavy `DashboardHeader` (with sign-out), the old `DashboardInsightsRow` stat tiles, a side-by-side goals grid, and `DashboardMainGrid`. Meanwhile the dashboard's "Insights & Assessments" accordion duplicates some of the same content (WeeklyProgressSummary, FocusAreas, DailyCheckInCard, TrendChart, AssessmentCard).

### Recommended structure for `/progress`

The Progress page should be the **dedicated analytics home** — everything in the dashboard's Insights accordion moves here permanently, and the accordion on the dashboard gets removed (or becomes just a link to this page).

**New Progress page order:**
1. **Lightweight header** — back arrow + "Progress & Trends" title (remove the full DashboardHeader)
2. `DashboardInsightsRow` — weekly stat tiles (keep, useful summary at top)
3. `WeeklyProgressSummary` — your week at a glance
4. `TrendChart` — 7-day mood/stress chart
5. `FocusAreas` — your focus areas
6. `DailyCheckInCard` — daily check-in status
7. `DailyWellnessGoals` + `MoodGoalTracker` — goals grid (keep, they belong here)
8. `FavoritesSection` — saved content
9. `AssessmentCard` — clinical assessment
10. `DashboardMainGrid` — tracks, circles, achievements

**Dashboard change:**
- Remove the full "Insights & Assessments" accordion (its contents now live on `/progress`)
- Replace with a single prominent "View Progress & Insights →" link card

### Files to change
- `src/pages/Progress.tsx` — reorder sections, swap header, add WeeklyProgressSummary + TrendChart + FocusAreas + DailyCheckInCard + AssessmentCard (importing from dashboard components)
- `src/pages/Dashboard.tsx` — remove the full Insights accordion, replace with a simple link card to `/progress`
