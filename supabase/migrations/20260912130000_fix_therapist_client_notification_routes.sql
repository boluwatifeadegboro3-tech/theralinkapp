-- The /therapist/client/:clientId route (TherapistClient.tsx) looks up the
-- relationship by matching :clientId against therapist_clients.client_user_id
-- (the CLIENT's own user id) — but two notification triggers built that
-- route using the therapist_clients row's own id (the relationship id)
-- instead. Clicking "New client connected" or "New message from a client"
-- landed on a URL the page could never resolve, and it bounced the
-- therapist back to /therapist with "Access denied. You don't have access
-- to this client's data" — even though they plainly do.
CREATE OR REPLACE FUNCTION public.notify_therapist_client_accepted()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'accepted' AND (OLD.status IS DISTINCT FROM 'accepted') THEN
    -- Notify therapist
    PERFORM public._create_notification(
      NEW.therapist_user_id,
      'client_connected',
      'New client connected',
      'A client has accepted your connection.',
      '/therapist/client/' || NEW.client_user_id::text,
      jsonb_build_object('therapist_client_id', NEW.id, 'client_id', NEW.client_user_id)
    );
    -- Notify client
    IF NEW.client_user_id IS NOT NULL THEN
      PERFORM public._create_notification(
        NEW.client_user_id,
        'connection_accepted',
        'Your therapist accepted your connection',
        'You can now message and book sessions.',
        '/my-therapist',
        jsonb_build_object('therapist_client_id', NEW.id)
      );
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.notify_client_new_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _client_id UUID;
  _therapist_id UUID;
BEGIN
  IF NEW.risk_flagged THEN RETURN NEW; END IF;

  SELECT client_user_id, therapist_user_id INTO _client_id, _therapist_id
  FROM public.therapist_clients WHERE id = NEW.therapist_client_id;

  IF _client_id IS NULL THEN RETURN NEW; END IF;

  -- Only notify the recipient (the side that did NOT send).
  IF NEW.sender_id = _therapist_id THEN
    PERFORM public._create_notification(
      _client_id,
      'therapist_message',
      'New message from your therapist',
      LEFT(NEW.content, 120),
      '/my-therapist?thread=' || NEW.therapist_client_id::text,
      jsonb_build_object('therapist_client_id', NEW.therapist_client_id, 'message_id', NEW.id)
    );
  ELSIF NEW.sender_id = _client_id AND _therapist_id IS NOT NULL THEN
    PERFORM public._create_notification(
      _therapist_id,
      'client_message',
      'New message from a client',
      LEFT(NEW.content, 120),
      '/therapist/client/' || _client_id::text,
      jsonb_build_object('therapist_client_id', NEW.therapist_client_id, 'client_id', _client_id, 'message_id', NEW.id)
    );
  END IF;
  RETURN NEW;
END;
$$;
