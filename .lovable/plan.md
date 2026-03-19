
## Progress Page — Two fixes + Tools Strategy

### Fix 1: Remove the duplicate "Weekly Stats" section

`DashboardInsightsRow` is just a wrapper that renders `WeeklyProgressSummary` + `FocusAreas` + AI Insights side-by-side in a grid. So the Progress page currently shows:
- "Weekly Stats" → renders WeeklyProgressSummary + FocusAreas + AI Insights
- "Your Week at a Glance" → renders WeeklyProgressSummary again

**Fix:** Remove the `DashboardInsightsRow` accordion item entirely and replace it with three flat items:
1. "Your Week at a Glance" — `WeeklyProgressSummary` (already exists)
2. "AI Insights" — `AIInsightsPanel` (premium gated, was buried inside DashboardInsightsRow)
3. Keep "Focus Areas" as its own item (already exists)

This removes the duplication cleanly.

---

### Fix 2: Where should the Tools live?

Right now, therapeutic tools (Thought Challenger, Exposure Ladder, Worry Tree, TIPP Skill, etc.) only appear inside each individual track's detail page as a buried collapsible. Most users will never find them unless they're already deep inside a track.

**Recommendation — dedicated "Tools" accordion section on the Progress page:**

Add a 10th accordion item at the top of Progress called **"Therapeutic Tools"** that lists all available tools in one browsable place, grouped by category (Anxiety, Burnout, Depression, etc.), with the same open-one-at-a-time interaction the existing `TrackToolsSection` provides.

This is the right place because:
- Progress is already the user's "personal hub" — where they track their journey
- Tools complement the data (check a trend → open a relevant tool immediately)
- No new page/route needed — tools stay in context

**New accordion item (first or second position):**
```
"Therapeutic Tools" → renders a browsable tool picker showing all categories
```

Reuse the existing tool components from `src/components/tools/` — they already exist and are fully built. Just list them by category in the accordion, let users tap a tool and it expands inline, same UX as the existing TrackToolsSection.

---

### Final Progress page accordion order (10 items):

1. **Therapeutic Tools** — all tools grouped by focus area
2. **Your Week at a Glance** — `WeeklyProgressSummary`
3. **AI Insights** — `AIInsightsPanel` (premium gated)
4. **7-Day Trend** — `TrendChart`
5. **Focus Areas** — `FocusAreas` (standalone, not nested inside DashboardInsightsRow)
6. **Daily Check-In** — `DailyCheckInCard`
7. **Wellness Goals** — `DailyWellnessGoals` + `MoodGoalTracker`
8. **Saved Favourites** — `FavoritesSection`
9. **Clinical Assessment** — `AssessmentCard`
10. **Tracks & Achievements** — `DashboardMainGrid`

---

### Files to change

- `src/pages/Progress.tsx` — remove `DashboardInsightsRow` item, split into 3 separate items, add "Therapeutic Tools" accordion item using the all-tools list from `TrackToolsSection` logic
- Add `AIInsightsPanel` import (already exported from `@/components/dashboard`)

The tools list is already written in `TrackToolsSection.tsx` — the Progress page will use the same component map but display all categories at once instead of filtering by track name.
