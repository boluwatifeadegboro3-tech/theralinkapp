

## Improve Mood Goal: Weekly Check-In and Compassionate Reflection

### What Changes

The current Mood Goal card only lets users set a number target and passively watch the progress bar. This plan adds:

1. **Better Goal-Setting Experience** -- descriptive labels for each mood level, a motivational "why" prompt, and a suggested starting point based on recent mood data.

2. **End-of-Week Mood Goal Check-In** -- when the week ends (7 days after setting the goal), a modal/card appears:
   - If goal **met**: celebration with confetti, affirming message, option to keep or raise the goal.
   - If goal **not met**: a gentle, calming reflection flow instead of just showing "missed." This includes:
     - Warm, validating message ("Progress isn't always linear -- and that's okay")
     - Show how close they got (e.g., "You averaged 5.2, just 0.8 away from your target")
     - A short breathing/grounding prompt (reuse existing breathing UI patterns)
     - Guided reflection questions ("What felt hard this week?", "What's one small thing that helped?")
     - Option to adjust, keep, or remove the goal -- no pressure

3. **Mid-Week Nudge** -- when 3+ check-ins are logged and the average is trending below goal, show a gentle encouragement message on the card itself (not a modal) with a link to a calming resource.

---

### Technical Details

#### 1. Enhanced Goal-Setting UI (`MoodGoalTracker.tsx`)

- Add mood level labels next to the slider (3="Tough", 5="Okay", 7="Good", 10="Great")
- If user has check-in history, suggest a target slightly above their recent average
- Add a brief "Why set a mood goal?" tooltip/explainer

#### 2. New Component: `MoodGoalReflection.tsx`

A modal/dialog that appears when a weekly cycle completes. Logic:

- Track the goal-set date (new field `mood_goal_set_at` on profiles table)
- When `mood_goal_set_at` is 7+ days ago and user visits the dashboard, trigger the reflection
- Use `sessionStorage` to show it only once per week

**Goal Met Flow:**
- Trophy icon + confetti
- "You hit your mood goal this week!"
- Buttons: "Keep my goal" | "Raise it" (increments by 1)

**Goal Not Met Flow:**
- Warm heart icon, soft colors
- "Your average was X.X this week. That's okay -- every week is different."
- "How close you got" mini progress bar
- Collapsible "Take a moment" section with:
  - 3-breath guided prompt (simple animated circle, no full breathing protocol)
  - Two reflection prompts the user can optionally answer (stored locally, not in DB)
- Buttons: "Keep trying" | "Adjust my goal" | "Remove goal"

#### 3. Mid-Week Encouragement (`MoodGoalTracker.tsx`)

When `weeklyCheckIns.length >= 3` and `avgMood < goalTarget`:
- Show a gentle message: "You're at X.X so far -- remember, small steps count"
- Link to `/skills` or `/support-chat` for support

#### 4. Database Migration

Add one column to `profiles`:

```sql
ALTER TABLE profiles ADD COLUMN mood_goal_set_at timestamptz;
```

This tracks when the goal was set so we know when the weekly cycle ends.

Update the `updateGoal` mutation to also set `mood_goal_set_at = now()` when saving a new target, and `mood_goal_set_at = null` when clearing.

---

### Files

| File | Action |
|------|--------|
| `src/components/dashboard/MoodGoalTracker.tsx` | Add slider labels, suggested target, mid-week nudge, trigger reflection modal |
| `src/components/dashboard/MoodGoalReflection.tsx` | **New** -- weekly check-in modal with goal-met celebration and goal-not-met calming flow |
| `src/components/dashboard/index.ts` | Export `MoodGoalReflection` |
| `src/pages/Dashboard.tsx` | Render `MoodGoalReflection` alongside `MoodGoalTracker` |
| Database migration | Add `mood_goal_set_at` column to `profiles` |

No edge functions or external API calls needed. The breathing animation and reflection prompts are fully client-side.

