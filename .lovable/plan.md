
# 7-Day Stability Sprint + Growth Tab + Weekly Report + Emotional Timeline

This is a large feature set spanning 4 interconnected areas. Here's the full plan.

---

## 1. Database: New Table for Sprint Progress

Create a `stability_sprint_progress` table to track each user's 7-day sprint status:

| Column | Type | Purpose |
|--------|------|---------|
| `id` | uuid (PK) | Row identifier |
| `user_id` | uuid (FK profiles) | Owner |
| `day_number` | integer (1-7) | Which sprint day |
| `completed_at` | timestamptz | When they finished |
| `reflection_notes` | text | Optional reflection |
| `created_at` | timestamptz | Row creation |

Also add two columns to `profiles`:
- `stability_sprint_started_at` (timestamptz, nullable) -- when the sprint began
- `stability_sprint_completed` (boolean, default false) -- full sprint done

RLS: Users can only read/write their own rows.

---

## 2. 7-Day Stability Sprint

### Sprint Banner (Dashboard -- top priority, unmissable)

A new `StabilitySprintBanner` component appears prominently on the Dashboard for any user who hasn't completed the sprint. It shows:
- "Start your 7-Day Reset" (if not started)
- "Day X of 7 -- [today's title]" (if in progress)
- Progress dots (7 circles, filled as days complete)
- A CTA button leading to the sprint day page

This banner renders **before** other dashboard cards, right after the greeting.

### Sprint Day Content (new route: `/sprint`)

A new `StabilitySprint` page with the day's exercise:

| Day | Title | Content |
|-----|-------|---------|
| 1 | What's actually stressing you? | Guided prompt to list top 3 stressors + tag intensity |
| 2 | Breathing control under pressure | Guided 4-7-8 breathing with timer + reflection |
| 3 | Catch the thought | Identify automatic negative thoughts exercise |
| 4 | Reframe it | Take Day 3's thought and build a balanced alternative |
| 5 | Trigger awareness | Map personal triggers to body sensations |
| 6 | Self-talk rewrite | Replace inner critic statements with compassionate ones |
| 7 | Progress reflection | Review the week, see what changed, celebrate |

Each day is 3-5 minutes, with a simple guided UI, a "Complete" button, and optional reflection text.

### Files Created
- `src/pages/StabilitySprint.tsx` -- Sprint day page
- `src/components/sprint/StabilitySprintBanner.tsx` -- Dashboard banner
- `src/components/sprint/SprintDayContent.tsx` -- Individual day exercises
- `src/components/sprint/SprintProgress.tsx` -- Progress dots component
- `src/hooks/useStabilitySprint.ts` -- Data hook (React Query)
- Route added to `App.tsx`: `/sprint`

---

## 3. Growth Tab (new route: `/growth`)

A dedicated "Growth" page accessible from MobileBottomNav (replaces Skills for all users, or added as a new route with a link from Dashboard).

### Growth Page Contents

**Stats Cards:**
- Total calming sessions completed (query `spiral_sessions` count)
- Total journal entries (query `check_ins` count)
- Longest streak (query from `skill_practice_streaks` or calculate from check-ins)
- Mood trend badge: "Improving" / "Stable" / "High Stress" (derived from last 14 days of check-ins)

**Your Journey Section (Emotional Timeline):**
- Mood trend graph (reuse existing `TrendChart` logic, extended to 30 days)
- Total spirals interrupted (count from `spiral_sessions`)
- Longest calm streak (days between spirals)
- Most common emotional trigger (aggregate `feeling_tags` from check-ins)

### Files Created
- `src/pages/Growth.tsx` -- Growth page
- `src/components/growth/GrowthStats.tsx` -- Stats cards
- `src/components/growth/EmotionalTimeline.tsx` -- Journey visualization
- `src/components/growth/MoodTrendBadge.tsx` -- Improving/Stable/High Stress badge
- `src/hooks/useGrowthData.ts` -- Data fetching hook
- Route added to `App.tsx`: `/growth`
- Link added to Dashboard and MobileBottomNav

---

## 4. Weekly Emotional Report (Sunday)

A `WeeklyEmotionalReport` component that renders on the Dashboard every Sunday (or if the user hasn't seen this week's report yet):

- "You showed up X times this week."
- "You handled stress X times." (spiral sessions count)
- "Your average anxiety rating dropped/rose by X."
- Dismissible with a "Got it" button, stores last-seen week in localStorage.

### Files Created
- `src/components/dashboard/WeeklyEmotionalReport.tsx`

---

## Technical Details

### Database Migration SQL

```sql
-- Sprint progress table
CREATE TABLE public.stability_sprint_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  day_number integer NOT NULL CHECK (day_number BETWEEN 1 AND 7),
  completed_at timestamptz DEFAULT now(),
  reflection_notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, day_number)
);

ALTER TABLE public.stability_sprint_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own sprint progress"
  ON public.stability_sprint_progress
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Profile columns for sprint state
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS stability_sprint_started_at timestamptz,
  ADD COLUMN IF NOT EXISTS stability_sprint_completed boolean DEFAULT false;
```

### Router Changes (App.tsx)

Add two new lazy-loaded routes:
- `/sprint` for the Stability Sprint page
- `/growth` for the Growth tab

### MobileBottomNav Update

Add a link or replace an existing nav item to include Growth (using a `TrendingUp` icon).

### Dashboard Integration

Insert `StabilitySprintBanner` right after `DashboardGreeting` -- it will self-hide once the sprint is complete. Insert `WeeklyEmotionalReport` after the banner (shows only on Sundays or if unseen).

### Data Flow

- `useStabilitySprint` hook queries `stability_sprint_progress` for the current user
- `useGrowthData` hook batches queries to `check_ins`, `spiral_sessions`, `skill_practice_streaks`, and `skill_practice_log`
- All components use React Query with appropriate staleTime for caching
