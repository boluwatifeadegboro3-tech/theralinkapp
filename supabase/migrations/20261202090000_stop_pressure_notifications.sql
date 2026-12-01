-- Stop notifications that pressure people instead of helping them.
--
-- 1. The nightly streak push ("Don't lose your N-day streak! Check in before
--    midnight.") is loss-framed: for someone having a hard week, a broken
--    streak is a small failure delivered by the app. Unscheduled; the
--    function stays deployed but nothing calls it.
-- 2. The morning and night wellness nudges ("Morning Stabilization",
--    "Night Spiral Intercept") were on by default and Settings never showed a
--    switch for them, so the only way to stop them was to turn off all
--    notifications. They now default to off and are switched off for
--    everyone; they were never something people chose.
-- 3. The daily "A moment for today" message keeps its Settings switch, but
--    new accounts start with it off. Existing choices are left alone.

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.unschedule('streak-reminder-daily')
    WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'streak-reminder-daily');
  END IF;
END $$;

ALTER TABLE public.user_preferences
  ALTER COLUMN morning_stabilization_enabled SET DEFAULT false,
  ALTER COLUMN midday_reset_enabled SET DEFAULT false,
  ALTER COLUMN night_intercept_enabled SET DEFAULT false,
  ALTER COLUMN daily_quote_enabled SET DEFAULT false;

UPDATE public.user_preferences
SET morning_stabilization_enabled = false,
    midday_reset_enabled = false,
    night_intercept_enabled = false
WHERE morning_stabilization_enabled IS DISTINCT FROM false
   OR midday_reset_enabled IS DISTINCT FROM false
   OR night_intercept_enabled IS DISTINCT FROM false;
