-- A session request nobody answered before its own time is closed, the client
-- gets back anything they paid, and both people are told. The function
-- expire-session-requests does it every five minutes.
-- Safe to run more than once.

ALTER TABLE public.session_requests DROP CONSTRAINT IF EXISTS session_requests_status_check;
ALTER TABLE public.session_requests ADD CONSTRAINT session_requests_status_check
  CHECK (status IN ('pending', 'confirmed', 'declined', 'rescheduled', 'cancelled', 'completed', 'expired'));

-- A free first session nobody answered can be asked for again.
CREATE OR REPLACE FUNCTION public.free_intro_available(p_therapist_client_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.therapist_clients tc
    JOIN public.profiles p ON p.id = tc.therapist_user_id
    WHERE tc.id = p_therapist_client_id
      AND tc.status = 'active'
      AND COALESCE(p.free_consultation, false)
      AND (auth.uid() IS NULL OR auth.uid() IN (tc.client_user_id, tc.therapist_user_id))
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.session_requests r
    WHERE r.therapist_client_id = p_therapist_client_id
      AND r.is_free_consultation
      AND r.status NOT IN ('declined', 'cancelled', 'withdrawn', 'expired')
  )
  AND NOT EXISTS (
    SELECT 1 FROM public.therapist_client_video_sessions v
    WHERE v.therapist_client_id = p_therapist_client_id
      AND v.is_free_consultation
  );
$$;

-- Money is told separately, by the refund itself. Requests that passed long
-- ago close quietly: news about them would only confuse.
CREATE OR REPLACE FUNCTION public.notify_session_request_expired()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _tc record;
BEGIN
  IF NEW.proposed_time < now() - interval '2 days' THEN RETURN NEW; END IF;
  SELECT client_user_id, therapist_user_id INTO _tc
  FROM public.therapist_clients WHERE id = NEW.therapist_client_id;

  IF _tc.client_user_id IS NOT NULL THEN
    PERFORM public._create_notification(
      _tc.client_user_id, 'session_request_declined', 'Your session request has closed',
      'Your therapist did not answer before the time you asked for. You can ask for another time, and anything you paid is refunded in full.',
      '/my-therapist?tab=sessions', jsonb_build_object('expired_request_id', NEW.id));
  END IF;
  IF _tc.therapist_user_id IS NOT NULL THEN
    PERFORM public._create_notification(
      _tc.therapist_user_id, 'session_request_cancelled', 'A session request has closed',
      'It was not answered before the time asked for. Anything the client paid is refunded in full.',
      '/therapist?tab=requests', jsonb_build_object('expired_request_id', NEW.id));
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.notify_session_request_expired() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_notify_session_request_expired ON public.session_requests;
CREATE TRIGGER trg_notify_session_request_expired
  AFTER UPDATE OF status ON public.session_requests
  FOR EACH ROW WHEN (NEW.status = 'expired' AND OLD.status = 'pending')
  EXECUTE FUNCTION public.notify_session_request_expired();

SELECT cron.unschedule(jobid) FROM cron.job WHERE jobname = 'expire-session-requests-every-5-min';
SELECT cron.schedule('expire-session-requests-every-5-min', '*/5 * * * *', $job$
SELECT net.http_post(
  url := 'https://wkhdtaxhbsfuwvyofesz.supabase.co/functions/v1/expire-session-requests',
  headers := jsonb_build_object(
    'Content-Type', 'application/json',
    'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndraGR0YXhoYnNmdXd2eW9mZXN6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY3ODA3MjMsImV4cCI6MjA4MjM1NjcyM30.q7cXDIcqnd9SB34VZ8J2z6ZvOT32GcGtzAzR42Qn1fk',
    'x-scheduler-token', (SELECT token FROM private.scheduler_token LIMIT 1)
  ),
  body := '{}'::jsonb
);
$job$);
