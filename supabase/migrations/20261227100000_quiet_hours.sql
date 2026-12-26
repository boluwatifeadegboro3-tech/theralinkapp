-- Quiet hours: phone alerts wait until they end (send-notification-push).
-- Empty means the person has not set any, so nothing changes until they do.
-- Safe to run more than once.
ALTER TABLE public.user_preferences
  ADD COLUMN IF NOT EXISTS quiet_from time,
  ADD COLUMN IF NOT EXISTS quiet_until time;

COMMENT ON COLUMN public.user_preferences.quiet_from IS 'Start of the hours phone alerts are held, on the clock of profiles.timezone.';
COMMENT ON COLUMN public.user_preferences.quiet_until IS 'End of the hours phone alerts are held.';

NOTIFY pgrst, 'reload schema';

-- Should show 2.
SELECT count(*) AS should_be_2 FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'user_preferences' AND column_name IN ('quiet_from', 'quiet_until');
