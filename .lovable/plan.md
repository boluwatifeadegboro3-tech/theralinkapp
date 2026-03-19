
## Dashboard Restructure — Simplify & Compartmentalize

### Current problem
The dashboard has ~15+ sections stacked vertically. Many are conditionally rendered but still add cognitive load. The "Progress & Explore" accordion hides good content but is buried.

### Proposed structure

**Above the fold (always visible):**
1. Greeting + streak badge (keep as-is)
2. TodayFocusCard (keep — single most important action)
3. MyTherapistCard + TherapistAssignmentsCard (keep — high value)
4. QuickActionHub pill row (keep)

**Remove entirely (noise reducers):**
- `StabilitySprintBanner` — promotional, low signal
- `RotatingPromoBanner` — noisy inside accordion
- `WeeklyChallengeCard` — low engagement, conditional
- `DailyWellnessGoals` + `MoodGoalTracker` side-by-side grid — move to a dedicated `/progress` page
- `DashboardInsightsRow` — move to `/progress` page
- `DashboardMainGrid` (TrendChart, GuidedTracksCard, PeerCirclesCard, Achievements) — move to `/progress` page
- `FavoritesSection` — move to `/progress` page
- `WelcomeBackModal` — keep (it's a modal, no layout cost)

**"Progress & Explore" accordion — slim down to just:**
- `DailyQuote`
- 3-card grid: `AssessmentCard`, `DailySkillSuggestion`, `UpcomingCircleSession`
- Link to full `/progress` page: "View all trends & progress →"

**New `/progress` page (dedicated compartment):**
- `DashboardInsightsRow` (weekly stats)
- `TrendChart` (7-day mood/stress)
- `DailyWellnessGoals` + `MoodGoalTracker`
- `FavoritesSection`
- `DashboardMainGrid` (tracks, circles, achievements)

### Files to change
- `src/pages/Dashboard.tsx` — remove sections, simplify accordion
- `src/pages/Progress.tsx` — new page (create)
- `src/App.tsx` — add `/progress` route
- `src/components/MobileBottomNav.tsx` — add Progress tab

### Result
Above-the-fold: ~4 items. Accordion: 2-3 items + link. All analytics/trends live on their own dedicated page reachable from the nav.
