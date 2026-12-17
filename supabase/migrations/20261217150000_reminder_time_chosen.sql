-- Whether the person picked their reminder time themselves. When they have
-- not, daily reminders follow the time they usually check in instead of 9:00.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS reminder_time_chosen boolean NOT NULL DEFAULT false;
