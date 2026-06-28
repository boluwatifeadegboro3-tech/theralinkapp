## Changes

**1. Remove the floating "+" button from the mobile bottom nav**
- In `src/components/MobileBottomNav.tsx`, delete the `<CenterCheckInButton />` render and its component definition. Drop the unused `Plus` and `useNavigate` imports.

**2. Reorder the dashboard so the greeting sits at the top and Today's Focus takes the slot where "How are you right now?" currently lives**
- In `src/pages/Dashboard.tsx`, restructure the main column to:
  1. `HeroGreeting` (with week strip) — top
  2. `RiskFlagWarning`, `NextSessionPill`, `TherapistConnectionBanner` (status row)
  3. `YourPathTodayCard` (Today's Focus — replaces the MoodQuickCard slot)
  4. `SavedPathCard`
  5. `MyTherapistCard`
  6. "If you're in crisis" → `EmergencyRegulationButton`
  7. `RightNowSection`
  8. Between-session cluster (`TheralinkNoticeCard` + `BetweenSessionGrid`)
  9. Secondary (`TherapistSuggestionCard` on <xl)
  10. Daily reflection quote
- Remove the `MoodQuickCard` render (the "How are you right now?" card) since Today's Focus replaces it. Drop its now-unused import.

No other components, business logic, data hooks, or styling tokens change.
