-- client_requests.expires_at has been set on every row since the table was
-- created (default now() + 30 days), and the status CHECK constraint and
-- connection_history.event CHECK constraint both already allow 'expired' —
-- but nothing ever transitioned a row into that state. A connection
-- request a therapist never responds to just sits there as 'pending'
-- forever, confusing both sides: the therapist's requests tab still shows
-- it as actionable, and the client still sees it as "waiting", with no
-- indication they could just send a fresh request.
--
-- Extend the existing status-transition trigger to handle 'expired' the
-- same way it already handles accepted/declined/cancelled (notify the
-- client, log to connection_history), then schedule a cron job that
-- actually performs the transition. No edge function needed — this is a
-- plain UPDATE, so the job runs the SQL directly rather than going through
-- net.http_post like the email-sending cron jobs in this project do.
CREATE OR REPLACE FUNCTION public.on_client_request_response()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'accepted' AND (OLD.status IS DISTINCT FROM 'accepted') THEN
    INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
    VALUES (NEW.therapist_user_id, NEW.client_user_id, 'active', now())
    ON CONFLICT (therapist_user_id, client_user_id)
    DO UPDATE SET status = 'active', connected_at = COALESCE(public.therapist_clients.connected_at, now());

    INSERT INTO public.notifications (user_id, kind, title, body, route)
    VALUES (NEW.client_user_id, 'connection_accepted', 'Connection request accepted',
      'Your therapist accepted your connection request.', '/connections?tab=connected');

    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'accepted', 'client_requests', NEW.id);

  ELSIF NEW.status = 'declined' AND (OLD.status IS DISTINCT FROM 'declined') THEN
    INSERT INTO public.notifications (user_id, kind, title, body, route)
    VALUES (NEW.client_user_id, 'connection_declined', 'Connection request update',
      'Your therapist has responded to your request.', '/connections?tab=declined');
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'declined', 'client_requests', NEW.id);

  ELSIF NEW.status = 'cancelled' AND (OLD.status IS DISTINCT FROM 'cancelled') THEN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'cancelled', 'client_requests', NEW.id);

  ELSIF NEW.status = 'expired' AND (OLD.status IS DISTINCT FROM 'expired') THEN
    INSERT INTO public.notifications (user_id, kind, title, body, route)
    VALUES (NEW.client_user_id, 'connection_request_expired', 'Connection request expired',
      'Your connection request expired without a response. You can send a new one anytime.', '/therapists');
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event, source_table, source_id)
    VALUES (NEW.client_user_id, NEW.therapist_user_id, 'client', 'expired', 'client_requests', NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

DO $$
BEGIN
  PERFORM cron.unschedule('expire-stale-client-requests')
  WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'expire-stale-client-requests');

  PERFORM cron.schedule(
    'expire-stale-client-requests',
    '*/15 * * * *',
    $job$
    UPDATE public.client_requests
    SET status = 'expired', responded_at = now()
    WHERE status = 'pending' AND expires_at < now();
    $job$
  );
END $$;
