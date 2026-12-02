-- Notifications around real events: "your session is tomorrow".
--
-- Nothing reminded people about an upcoming 1:1 session. Hourly, this sends
-- one notification to the client and one to the therapist for each
-- scheduled session starting 20-28 hours from now, then marks it so it is
-- never sent twice. It goes through _create_notification, so it shows in
-- the app and follows the same delivery pipeline as other notifications.
ALTER TABLE public.therapist_client_video_sessions
  ADD COLUMN IF NOT EXISTS reminder_sent_at timestamptz;

CREATE OR REPLACE FUNCTION public.notify_sessions_tomorrow()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
  v_count integer := 0;
BEGIN
  FOR r IN
    SELECT s.id, s.scheduled_for, tc.client_user_id, tc.therapist_user_id
    FROM therapist_client_video_sessions s
    JOIN therapist_clients tc ON tc.id = s.therapist_client_id AND tc.status = 'active'
    WHERE s.status = 'scheduled'
      AND COALESCE(s.is_demo, false) = false
      AND s.reminder_sent_at IS NULL
      AND s.scheduled_for >= now() + interval '20 hours'
      AND s.scheduled_for < now() + interval '28 hours'
    FOR UPDATE OF s SKIP LOCKED
  LOOP
    IF r.client_user_id IS NOT NULL THEN
      PERFORM public._create_notification(
        r.client_user_id, 'session_tomorrow', 'Your session is tomorrow',
        'Anything you want to bring up? Add it to your list so it isn''t forgotten.',
        '/my-therapist', jsonb_build_object('session_id', r.id, 'scheduled_for', r.scheduled_for)
      );
    END IF;
    PERFORM public._create_notification(
      r.therapist_user_id, 'session_tomorrow', 'Session tomorrow',
      'Their "Before next session" summary is ready when you are.',
      '/therapist?tab=sessions', jsonb_build_object('session_id', r.id, 'scheduled_for', r.scheduled_for)
    );
    UPDATE therapist_client_video_sessions SET reminder_sent_at = now() WHERE id = r.id;
    v_count := v_count + 1;
  END LOOP;
  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.notify_sessions_tomorrow() FROM PUBLIC, anon, authenticated;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.unschedule('session-tomorrow-reminder-hourly')
    WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'session-tomorrow-reminder-hourly');
    PERFORM cron.schedule('session-tomorrow-reminder-hourly', '15 * * * *', 'SELECT public.notify_sessions_tomorrow();');
  END IF;
END $$;
