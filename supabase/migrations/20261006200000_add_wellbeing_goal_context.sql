-- The person's own words about their day-to-day and what they're already
-- planning to do, asked once at goal-creation time. generate-focus-plan
-- folds this into the goal's daily concern so the steps it builds are
-- actually grounded in their real routine instead of a generic trigger
-- match. Nullable and optional — skipping it just means the goal falls
-- back to today's behaviour (a pacing note alone, no day-to-day detail).
ALTER TABLE public.wellbeing_goals ADD COLUMN IF NOT EXISTS context text;
