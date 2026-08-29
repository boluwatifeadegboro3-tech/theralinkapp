ALTER TABLE public.user_preferences
  ADD COLUMN IF NOT EXISTS push_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS push_reminder_hour smallint NOT NULL DEFAULT 9,
  ADD COLUMN IF NOT EXISTS push_daily_reminder boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS push_weekly_progress boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS push_goal_reminders boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS push_prompt_dismissed_at timestamptz;

ALTER TABLE public.user_preferences
  DROP CONSTRAINT IF EXISTS user_preferences_push_reminder_hour_check;

ALTER TABLE public.user_preferences
  ADD CONSTRAINT user_preferences_push_reminder_hour_check
  CHECK (push_reminder_hour >= 0 AND push_reminder_hour <= 23);