-- Replaces the 3-bucket "morning/lunchtime/evening/off" nudge-time picker
-- with a real time-of-day preference. profiles.preferred_nudge_time is
-- read by exactly two places (verified: NudgeTimeCard.tsx and
-- send-wellbeing-reminders/index.ts) and written by none besides
-- NudgeTimeCard, so it's safe to add the real column alongside it and
-- retire the bucket column from both call sites rather than mutate its
-- type in place.
--
-- "off" in the old picker didn't just skip the nudge at a bucket time, it
-- muted the daily check-in reminder entirely regardless of the separate
-- Settings > Notifications toggle — collapsing two independent ideas
-- (when vs. whether) into one field. That's preserved on migrate: anyone
-- who had explicitly chosen "off" gets checkin_reminder_enabled turned
-- off too, so their actual preference (don't remind me) survives even
-- though the new field can only hold a time, not an on/off state.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS reminder_time time DEFAULT '09:00:00';

UPDATE public.profiles
SET reminder_time = CASE preferred_nudge_time
  WHEN 'morning' THEN '09:00:00'::time
  WHEN 'lunchtime' THEN '13:00:00'::time
  WHEN 'evening' THEN '19:00:00'::time
  WHEN 'off' THEN '09:00:00'::time
  ELSE reminder_time
END
WHERE preferred_nudge_time IS NOT NULL;

UPDATE public.user_preferences up
SET checkin_reminder_enabled = false
FROM public.profiles p
WHERE p.id = up.user_id AND p.preferred_nudge_time = 'off';

COMMENT ON COLUMN public.profiles.preferred_nudge_time IS
  'Deprecated — superseded by reminder_time (an exact time-of-day) plus the existing checkin_reminder_enabled/daily_quote_enabled toggles. No longer read by any function.';
