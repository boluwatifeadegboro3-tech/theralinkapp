

## Add a General Activity Streak Page with Sectioned Activity History

### Overview

Create a new `/activity` page that serves as a unified "Activity & Streak" hub. It shows a general app-wide streak (counting any day the user did *something* -- check-in, skill practice, reflection, spiral session, module completion, or thought challenge) and groups all logged activities into readable, filterable sections.

### What the User Will See

1. **General App Streak** -- a large, prominent streak counter at the top showing consecutive days of any activity. Includes milestone badges (7, 14, 30, 60 days).

2. **Activity Timeline** -- a date-grouped feed of everything the user has logged, with each entry type styled distinctly:
   - Check-ins (mood emoji, mood/stress scores, feeling tags)
   - Reflections (reflection text, linked mood)
   - Skill practices (skill name, duration, confidence rating)
   - Spiral sessions (triggers, selected action, whether stabilised)
   - Module completions (module title, track name)
   - Thought challenges (situation, emotion, balanced thought)

3. **Section Filter Tabs** -- tabs to filter by activity type: All | Check-ins | Reflections | Skills | Spirals | Modules | Thought Challenges

4. **Date range filter** -- same pattern as Journal page (7/30/90/all days)

### Technical Plan

**1. New hook: `src/hooks/useActivityFeed.ts`**

Fetches from multiple tables in parallel:
- `check_ins` -- id, mood_int, stress_int, reflection_text, feeling_tags, created_at
- `skill_practice_log` joined with `skill_library` -- practiced_at, duration_seconds, confidence_rating, skill name
- `spiral_sessions` -- started_at, trigger_tags, selected_action, state_stabilised
- `module_completions` joined with `modules` -- completed_at, module title
- `thought_challenges` -- created_at, situation, emotion, balanced_thought

Merges all into a unified `ActivityItem[]` array sorted by date descending. Also computes the general streak by extracting unique dates from all activities and running the same consecutive-day logic from `streakUtils.ts`.

**2. Updated streak utility: `src/lib/streakUtils.ts`**

Add a new function `calculateGeneralStreak(activities: { date: string }[])` that accepts pre-deduplicated date strings. The existing `calculateStreak` stays unchanged for backward compatibility.

**3. New page: `src/pages/Activity.tsx`**

Layout mirrors Journal page patterns:
- Header with back-to-dashboard button
- General streak display (large flame icon + count + milestone badge)
- Filter tabs (All, Check-ins, Reflections, Skills, Spirals, Modules, Challenges)
- Date range selector
- Activity timeline with date-group headers ("Today", "Yesterday", "February 18", etc.)

Each activity type gets a small card renderer:
- **Check-in card**: mood emoji, mood/stress numbers, feeling tags
- **Reflection card**: book icon, reflection text preview, linked mood
- **Skill card**: skill name, duration (formatted), confidence stars
- **Spiral card**: trigger tags, action taken, stabilisation status
- **Module card**: track name, module title, completion checkmark
- **Thought challenge card**: situation snippet, emotion, balanced thought

**4. Route registration: `src/App.tsx`**

Add `{ path: "/activity", element: <Activity /> }` with lazy import.

**5. Navigation links**

- Add link from Dashboard greeting area (next to "View Journal" link)
- Add link from Profile page in the activity section
- The page is accessible via `/activity` route

**6. Page meta: `src/config/pageMeta.ts`**

Add `activity` entry with title "Activity & Streak" and description.

### Files Changed

| File | Action |
|------|--------|
| `src/hooks/useActivityFeed.ts` | **New** -- fetches all activity types, merges, computes general streak |
| `src/lib/streakUtils.ts` | **Edit** -- add `calculateGeneralStreak` helper |
| `src/pages/Activity.tsx` | **New** -- full activity feed page with streak display and sectioned timeline |
| `src/App.tsx` | **Edit** -- add route for `/activity` |
| `src/config/pageMeta.ts` | **Edit** -- add page meta entry |
| `src/components/dashboard/DashboardGreeting.tsx` | **Edit** -- add "View Activity" link next to "View Journal" |

No database changes needed -- all data already exists in existing tables.
