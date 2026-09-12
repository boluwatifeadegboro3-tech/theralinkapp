-- notify_session_request_status() checked NEW.status = 'accepted', but
-- session_requests.status has never allowed that value — the app always
-- sets 'confirmed' (see SessionRequestsCard.tsx's respondClientSession).
-- The "your session is confirmed" branch was therefore dead code: clients
-- never got a live notification when their session was confirmed (only
-- the decline branch's literal happened to match).
CREATE OR REPLACE FUNCTION public.notify_session_request_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _client_id UUID;
BEGIN
  IF NEW.status = OLD.status THEN RETURN NEW; END IF;

  SELECT client_user_id INTO _client_id
  FROM public.therapist_clients WHERE id = NEW.therapist_client_id;

  IF _client_id IS NULL THEN RETURN NEW; END IF;

  IF NEW.status = 'confirmed' THEN
    PERFORM public._create_notification(
      _client_id,
      'session_request_accepted',
      'Your session is confirmed',
      'Your therapist accepted your session request.',
      '/my-therapist',
      jsonb_build_object('request_id', NEW.id)
    );
  ELSIF NEW.status = 'declined' THEN
    PERFORM public._create_notification(
      _client_id,
      'session_request_declined',
      'Session request update',
      'Your therapist has responded to your request.',
      '/my-therapist',
      jsonb_build_object('request_id', NEW.id)
    );
  END IF;
  RETURN NEW;
END;
$$;
