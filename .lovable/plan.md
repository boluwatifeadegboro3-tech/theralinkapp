
## Context: Joel's Feedback

Joel's feedback is a screenshot of a message highlighting two things:
1. **"A LOT of stuff on many screens — feels overwhelming"** — the dashboard is cluttered with too many cards, sections, and banners stacked vertically
2. **"Is it downloadable onto phones?"** — asking about PWA/native app availability

Looking at `Dashboard.tsx`, the render tree has roughly **17+ distinct visual sections** stacked on the page, many always visible regardless of context:
- RotatingPromoBanner
- DashboardGreeting
- Streak pill
- TodayFocusCard
- StabilitySprintBanner
- SpiralFollowUpHandler / SpiralHistoryCard (conditional)
- DailyQuote
- DailyWellnessGoals + MoodGoalTracker (grid) — after 1 check-in
- WeeklyChallengeCard — conditional
- ContinueTrackCard — premium+active
- QuickActionHub
- MyTherapistCard
- TherapistAssignmentsCard
- Secondary engagement grid (AssessmentCard, DailySkillSuggestion, UpcomingCircleSession)
- FavoritesSection
- WeeklyCheckinPrompt
- DashboardInsightsRow (3 cards)
- DashboardMainGrid (6 cards in a grid)

## Plan

### 1. Reduce visible sections on the dashboard

**Strategy: "Progressive Disclosure" — show only the most important 4-5 items at all times. Move everything else behind a "See more" / "Explore" toggle.**

**Always visible (above the fold):**
- `DashboardGreeting` + streak pill (merged/compact)
- `TodayFocusCard` (single most relevant action — already smart)
- `QuickActionHub` (emotion-based shortcuts — already dismissible)
- `MyTherapistCard` + `TherapistAssignmentsCard` (only if user has a therapist connection — already conditional)

**Collapsed into an expandable "Your Progress" section (default: collapsed for new users, expanded for returning):**
- `DashboardInsightsRow` (WeeklyProgressSummary, FocusAreas, AIInsights)
- `DashboardMainGrid` (TrendChart, GuidedTracks, PeerCircles, Achievements)

**Remove or consolidate from default view:**
- `DailyQuote` — move inside the collapsed section or remove (nice-to-have, not core)
- `WeeklyChallengeCard` — move to collapsed section
- `DailyWellnessGoals` + `MoodGoalTracker` — move to collapsed section
- `FavoritesSection` — move to collapsed section
- `WeeklyCheckinPrompt` — already conditional, keep as-is
- `RotatingPromoBanner` — keep but only show once per session (already implemented)
- `SpiralHistoryCard` — keep (only shows when needed)
- `StabilitySprintBanner` — keep (contextual)
- `ContinueTrackCard` — keep (high value when active)

**Secondary engagement grid** (`AssessmentCard`, `DailySkillSuggestion`, `UpcomingCircleSession`) — move inside collapsed section

### 2. Add PWA install prompt / info

Add a small, dismissible banner or card near the bottom of the dashboard (or in the greeting area) letting users know the app is installable on their phone. The existing `InstallPrompt` component should already handle the actual install trigger — confirm it exists and wire it to the dashboard if not already showing.

---

## Files to Change

```text
src/pages/Dashboard.tsx
  - Wrap the lower 2/3 of the page in a collapsible "See more" accordion
  - Remove DailyQuote from default view (move inside accordion)
  - Keep above-fold: Greeting+streak, TodayFocusCard, QuickActionHub,
    MyTherapistCard, TherapistAssignmentsCard (conditional)
  - Add PWA install nudge if not already surfaced

src/components/dashboard/DashboardGreeting.tsx (check)
  - Optionally merge streak pill into the greeting row to save vertical space
```

**No database changes needed.**

### What this achieves

- First-time users (like Joel) see a clean, focused screen with 1 clear action
- Returning users who want their full progress data can expand it
- The app still has all the same features — they're just not all visible at once
- PWA question is answered in-app with an install nudge
