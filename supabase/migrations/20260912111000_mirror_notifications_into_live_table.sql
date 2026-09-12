-- The app has two notification pipelines: the legacy `message_notifications`
-- table (written by several triggers and one client-side insert) and the
-- newer `notifications` table (populated via `_create_notification`, read
-- by `useNotifications`/`NotificationBell`, which is the only bell actually
-- mounted anywhere in the app). Nothing reads `message_notifications`
-- anymore, so every event that only wrote there — risk flags, new
-- assignments, scheduling proposals — was invisible to its recipient.
--
-- Fix: make those writers also insert into the live `notifications` table.
-- The `message_notifications` inserts are left in place (harmless, avoids
-- touching anything else that might still reference them) but are no
-- longer load-bearing for anyone actually seeing the alert.

-- 1) Risk flag → notify the client's therapist (safety-critical: this is
--    the one path that's supposed to reach a human).
CREATE OR REPLACE FUNCTION public.notify_therapist_of_risk_flag()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_therapist_id uuid;
BEGIN
  SELECT therapist_user_id INTO v_therapist_id
  FROM therapist_clients
  WHERE client_user_id = NEW.user_id
    AND status = 'active'
  LIMIT 1;

  IF v_therapist_id IS NOT NULL THEN
    INSERT INTO message_notifications (user_id, message_type, reference_id)
    VALUES (v_therapist_id, 'risk_flag', NEW.id);

    PERFORM public._create_notification(
      v_therapist_id,
      'risk_flag',
      'Client risk alert',
      COALESCE(NEW.reason, 'A client check-in or message needs your attention.'),
      '/therapist',
      jsonb_build_object('risk_flag_id', NEW.id, 'client_id', NEW.user_id)
    );
  END IF;

  RETURN NEW;
END;
$$;

-- 2) New assignment → notify the client.
CREATE OR REPLACE FUNCTION public.notify_client_of_assignment()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO message_notifications (user_id, message_type, reference_id)
  VALUES (NEW.client_id, 'new_assignment', NEW.id);

  PERFORM public._create_notification(
    NEW.client_id,
    'new_assignment',
    'New exercise assigned',
    'Your therapist assigned you something new to try.',
    '/my-therapist',
    jsonb_build_object('assignment_id', NEW.id)
  );

  RETURN NEW;
END;
$$;

-- 3) Scheduling proposal sent → notify the client. Runs server-side
--    (SECURITY DEFINER, looks up client_user_id itself) instead of the
--    fragile client-side insert in ProposeSessionDialog.tsx, which could
--    silently drop the notification if the nested lookup failed.
CREATE OR REPLACE FUNCTION public.notify_client_of_session_proposal()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_client_id uuid;
BEGIN
  SELECT client_user_id INTO v_client_id
  FROM public.therapist_clients
  WHERE id = NEW.therapist_client_id;

  IF v_client_id IS NOT NULL THEN
    PERFORM public._create_notification(
      v_client_id,
      'session_proposal',
      'Your therapist proposed a time',
      'Pick a time that works for your next session.',
      '/my-therapist',
      jsonb_build_object('proposal_id', NEW.id, 'therapist_client_id', NEW.therapist_client_id)
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_client_of_session_proposal ON public.session_slot_proposals;
CREATE TRIGGER trg_notify_client_of_session_proposal
  AFTER INSERT ON public.session_slot_proposals
  FOR EACH ROW EXECUTE FUNCTION public.notify_client_of_session_proposal();

-- 4) Client accepts/declines a proposal → notify the therapist. This is
--    the therapist's only signal today that a proposal was actioned at
--    all (the Requests inbox doesn't surface proposals separately).
CREATE OR REPLACE FUNCTION public.notify_therapist_of_proposal_response()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_therapist_id uuid;
BEGIN
  IF NEW.status = OLD.status THEN RETURN NEW; END IF;
  IF NEW.status NOT IN ('accepted', 'declined') THEN RETURN NEW; END IF;

  SELECT therapist_user_id INTO v_therapist_id
  FROM public.therapist_clients
  WHERE id = NEW.therapist_client_id;

  IF v_therapist_id IS NOT NULL THEN
    PERFORM public._create_notification(
      v_therapist_id,
      'session_proposal_response',
      CASE WHEN NEW.status = 'accepted' THEN 'Client accepted a proposed time' ELSE 'Client declined proposed times' END,
      NULL,
      '/therapist',
      jsonb_build_object('proposal_id', NEW.id, 'therapist_client_id', NEW.therapist_client_id, 'status', NEW.status)
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_therapist_of_proposal_response ON public.session_slot_proposals;
CREATE TRIGGER trg_notify_therapist_of_proposal_response
  AFTER UPDATE ON public.session_slot_proposals
  FOR EACH ROW EXECUTE FUNCTION public.notify_therapist_of_proposal_response();
