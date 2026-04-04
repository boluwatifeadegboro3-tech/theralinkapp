

## Two Changes: Session Prep Visibility + "Suggested Focus Today" Section

---

### 1. Make Session Prep Accessible on Therapist Dashboard

**Problem**: Session Prep is buried in a secondary tab below the fold. Therapists must scroll past "How It Works" and then find a tiny tab.

**Solution**: Add a "Session Preparation" card directly in the main dashboard sidebar (above or below "Today's Appointments") with a quick-access button that scrolls to / activates the Session Prep tab.

| File | Change |
|---|---|
| `src/pages/Therapist.tsx` | Add a `SessionPrepQuickAccess` card in the sidebar (`<aside>`) that shows the next client needing prep and a "Open Session Prep" button that sets `activeTab` to `'session-prep'` and scrolls to the tabs section |
| `src/components/therapist/SessionPrepQuickAccess.tsx` (NEW) | Small card showing: next upcoming client name, last mood score, and a prominent "Prepare Session" button |

---

### 2. Add "Suggested Focus Today" to Progress Page

**Problem**: The Progress page shows data but gives no actionable direction. Clients look at trends and leave without doing anything.

**Solution**: New `SuggestedFocusToday` component inserted between "Emotional Trends" (Section 2) and "Engagement" (Section 3) in `Progress.tsx`.

**Logic** — derives a single actionable suggestion from existing data (no new DB queries needed):

| Signal | Suggestion | CTA |
|---|---|---|
| Mood trending down (last 4 avg < previous 4) | "Your mood has been lower recently. A grounding exercise might help." | → `/tools` (exercises) |
| High stress (latest stress_int ≥ 4) | "Your stress is elevated. Try a calming session." | → `/calm` |
| No check-in today | "You haven't checked in today. A quick reflection helps track patterns." | → `/check-in` |
| Low reflection rate (<30%) | "Adding reflections to your check-ins helps your therapist understand context." | → `/check-in` |
| Streak active & mood stable | "You're on a roll! Keep the momentum with today's exercise." | → `/tools` |
| No recent exercises (0 completions in 7d) | "Try a therapeutic exercise — clients who practice between sessions improve faster." | → `/tools` |
| Default (everything OK) | "Things look stable. Consider journaling about what's working well." | → `/check-in` |

**Priority order**: risk signals first (declining mood, high stress), then engagement gaps (no check-in, no exercises), then positive reinforcement.

| File | Change |
|---|---|
| `src/components/progress/SuggestedFocusToday.tsx` (NEW) | Card with icon, suggestion text, and a single CTA button. Uses `useNavigate` for routing. Accepts check-in data, completions, mood trend, and stress as props. |
| `src/pages/Progress.tsx` | Import and render `<SuggestedFocusToday>` between Emotional Trends and Engagement sections. Pass existing `checkIns`, `completions`, `moodTrend`, and `trendCheckIns` as props. |

**Design**: Matches existing `Section` + `Card` pattern. Subtle gradient background (primary/5) to make it stand out as the key action item. Single prominent button, not a list.

