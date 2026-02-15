
# Spiral History Dashboard, Reflection Capture, and Follow-Up Trigger

## Overview

Three interconnected features that build progress identity, capture learning moments, and create a smart follow-up loop after each spiral session.

---

## 1. Spiral History Dashboard Card (Home Screen)

A new dashboard component that shows the user's spiral history as a progress identity builder.

**New file: `src/components/dashboard/SpiralHistoryCard.tsx`**

- Queries `spiral_sessions` for the current user (last 7 days)
- Displays: "You've handled X spirals this week." with a subtle strength-building message
- Shows most common trigger tag and most used action as quick insights
- If zero spirals this week, shows nothing (card hidden)
- Uses React Query with the dashboard stale time pattern (30s)

**Modify: `src/pages/Dashboard.tsx`**
- Import and add `SpiralHistoryCard` in the secondary engagement row (alongside AssessmentCard, DailySkillSuggestion)

**Modify: `src/components/dashboard/index.ts`**
- Export the new component

---

## 2. Immediate Reflection Capture (30 seconds, post-session)

A new phase inserted between the current "Time Horizon" (action selection) and "Follow-Up Scheduler" phases. Three quick-tap questions that take ~30 seconds.

**New file: `src/components/emergency/spiral-v2/ReflectionCapture.tsx`**

Three sequential mini-screens:

| Question | Options (quick tap) |
|---|---|
| "What triggered this?" | Already captured in Tag-Exit phase -- skip this, use existing data |
| "What did you learn?" | Pre-set chips: "I can handle it", "I need support", "I need rest", "It will pass", + optional free text |
| "What helped most?" | Chips from stages completed: "Breathing", "Naming it", "Reframing", "The action step", "Talking to Thera" |

Each question is a single tap. The data is stored in the spiral session record.

**Database migration**: Add two columns to `spiral_sessions`:
```sql
ALTER TABLE spiral_sessions ADD COLUMN reflection_learning text;
ALTER TABLE spiral_sessions ADD COLUMN reflection_most_helpful text;
```

**Modify: `src/components/emergency/spiral-v2/types.ts`**
- Add `'reflection'` to `SpiralV2Phase`
- Add `reflectionLearning` and `reflectionMostHelpful` to `SpiralSessionData`

**Modify: `src/components/emergency/spiral-v2/SpiralSessionModal.tsx`**
- Insert reflection phase after time-horizon, before followup
- Wire the new handler and pass data to session save

---

## 3. Follow-Up Trigger Push Notification

Create the missing `schedule-spiral-followup` Edge Function that the `FollowUpScheduler` component already calls.

**New file: `supabase/functions/schedule-spiral-followup/index.ts`**

- Receives `{ userId, delayMinutes }` in the body
- Stores a follow-up record in a new `spiral_followups` table with `notify_at` timestamp
- A second Edge Function (or the same one, called by pg_cron) sends the push notification at the right time

**New file: `src/components/emergency/spiral-v2/SpiralFollowUpHandler.tsx`**

A component rendered on the Dashboard that:
- Checks for pending follow-ups (spiral sessions from ~2 hours ago where the user scheduled a follow-up)
- Shows an inline prompt: "How did that go?"
- Three tap options: "Better", "Same", "Worse"
- If "Worse" -- auto-opens the spiral modal (back to regulation protocol)
- If "Better" or "Same" -- records the response and dismisses

**Database migration**: Create `spiral_followups` table:
```sql
CREATE TABLE spiral_followups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  spiral_session_id uuid REFERENCES spiral_sessions(id),
  notify_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  response text,
  responded_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE spiral_followups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own followups"
  ON spiral_followups FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

**Modify: `src/components/emergency/spiral-v2/FollowUpScheduler.tsx`**
- After scheduling, also insert a record into `spiral_followups` with `notify_at = now() + 2 hours`

**Modify: `src/pages/Dashboard.tsx`**
- Add `SpiralFollowUpHandler` that checks for pending follow-ups and shows the prompt

---

## Summary of File Changes

| File | Change |
|---|---|
| **New**: `src/components/dashboard/SpiralHistoryCard.tsx` | Dashboard card showing weekly spiral count and insights |
| **New**: `src/components/emergency/spiral-v2/ReflectionCapture.tsx` | 30-second post-session reflection (2 quick-tap questions) |
| **New**: `supabase/functions/schedule-spiral-followup/index.ts` | Edge function to schedule 2-hour follow-up push notification |
| **New**: `src/components/emergency/spiral-v2/SpiralFollowUpHandler.tsx` | Dashboard handler for "How did that go?" prompt |
| **Modify**: `src/components/emergency/spiral-v2/types.ts` | Add `reflection` phase, new session data fields |
| **Modify**: `src/components/emergency/spiral-v2/SpiralSessionModal.tsx` | Wire reflection phase, save new fields, link follow-up record |
| **Modify**: `src/components/emergency/spiral-v2/FollowUpScheduler.tsx` | Insert `spiral_followups` record when scheduling |
| **Modify**: `src/pages/Dashboard.tsx` | Add SpiralHistoryCard and SpiralFollowUpHandler |
| **Modify**: `src/components/dashboard/index.ts` | Export new components |

## Database Migrations

1. Add reflection columns to `spiral_sessions`
2. Create `spiral_followups` table with RLS
