-- The personal 4-week plan. Adds, to the tables daily plans already use:
--   outline: what each of the person's four weeks is about, and each look back
--   step:    the step written for that day
--   outcome: how the person said it went
-- Existing plans, days and notes are untouched. The rules on both tables stay
-- as they are: only the person can read or change their own plan.
-- Safe to run more than once.

ALTER TABLE public.user_daily_plans ADD COLUMN IF NOT EXISTS outline jsonb;
ALTER TABLE public.user_daily_plan_days ADD COLUMN IF NOT EXISTS step jsonb;
ALTER TABLE public.user_daily_plan_days ADD COLUMN IF NOT EXISTS outcome text;

ALTER TABLE public.user_daily_plan_days DROP CONSTRAINT IF EXISTS user_daily_plan_days_outcome_check;
ALTER TABLE public.user_daily_plan_days ADD CONSTRAINT user_daily_plan_days_outcome_check
  CHECK (outcome IS NULL OR outcome IN ('easier', 'expected', 'harder', 'missed'));

NOTIFY pgrst, 'reload schema';

-- Should show 3.
SELECT count(*) AS should_be_3
  FROM information_schema.columns
 WHERE table_schema = 'public'
   AND ((table_name = 'user_daily_plans' AND column_name = 'outline')
     OR (table_name = 'user_daily_plan_days' AND column_name IN ('step', 'outcome')));
