
-- 1. notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  route TEXT,
  data JSONB,
  read_at TIMESTAMPTZ,
  dismissed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_created
  ON public.notifications (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread
  ON public.notifications (user_id) WHERE read_at IS NULL AND dismissed_at IS NULL;

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view their own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users update their own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users delete their own notifications"
  ON public.notifications FOR DELETE
  USING (auth.uid() = user_id);

-- Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- 2. notification_preferences (per-user push opt-in)
CREATE TABLE IF NOT EXISTS public.notification_preferences (
  user_id UUID NOT NULL PRIMARY KEY,
  push_session_request BOOLEAN NOT NULL DEFAULT false,
  push_new_connection BOOLEAN NOT NULL DEFAULT false,
  push_messages BOOLEAN NOT NULL DEFAULT false,
  push_pre_session_digest BOOLEAN NOT NULL DEFAULT false,
  push_self_reminders BOOLEAN NOT NULL DEFAULT false,
  push_system_updates BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view their own prefs"
  ON public.notification_preferences FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert their own prefs"
  ON public.notification_preferences FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update their own prefs"
  ON public.notification_preferences FOR UPDATE USING (auth.uid() = user_id);

-- 3. Trigger function helper (SECURITY DEFINER bypasses RLS for inserts)
CREATE OR REPLACE FUNCTION public._create_notification(
  _user_id UUID, _kind TEXT, _title TEXT, _body TEXT, _route TEXT, _data JSONB
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, kind, title, body, route, data)
  VALUES (_user_id, _kind, _title, _body, _route, _data);
END;
$$;

-- 4. Session request → notify therapist (NO absence triggers, only real events)
CREATE OR REPLACE FUNCTION public.notify_session_request_created()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _therapist_id UUID;
  _client_id UUID;
BEGIN
  SELECT therapist_user_id, client_user_id INTO _therapist_id, _client_id
  FROM public.therapist_clients
  WHERE id = NEW.therapist_client_id;

  -- Only notify the therapist (the other side initiated it).
  IF NEW.requested_by = _client_id AND _therapist_id IS NOT NULL THEN
    PERFORM public._create_notification(
      _therapist_id,
      'session_request',
      'New session request',
      'A client has requested a session.',
      '/therapist?tab=requests&request=' || NEW.id::text,
      jsonb_build_object('request_id', NEW.id, 'client_id', _client_id)
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_session_request_created ON public.session_requests;
CREATE TRIGGER trg_notify_session_request_created
  AFTER INSERT ON public.session_requests
  FOR EACH ROW EXECUTE FUNCTION public.notify_session_request_created();

-- 5. Session request status change → notify client when accepted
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

  IF NEW.status = 'accepted' THEN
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

DROP TRIGGER IF EXISTS trg_notify_session_request_status ON public.session_requests;
CREATE TRIGGER trg_notify_session_request_status
  AFTER UPDATE ON public.session_requests
  FOR EACH ROW EXECUTE FUNCTION public.notify_session_request_status();

-- 6. therapist_clients accepted → notify both sides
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
      '/therapist/client/' || NEW.id::text,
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

DROP TRIGGER IF EXISTS trg_notify_therapist_client_accepted ON public.therapist_clients;
CREATE TRIGGER trg_notify_therapist_client_accepted
  AFTER UPDATE ON public.therapist_clients
  FOR EACH ROW EXECUTE FUNCTION public.notify_therapist_client_accepted();

-- 7. Therapist sends a message → notify client (only when therapist is sender,
--    and never on risk-flagged crisis content — crisis routes elsewhere).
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
      '/therapist/client/' || NEW.therapist_client_id::text,
      jsonb_build_object('therapist_client_id', NEW.therapist_client_id, 'message_id', NEW.id)
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_client_new_message ON public.therapist_client_messages;
CREATE TRIGGER trg_notify_client_new_message
  AFTER INSERT ON public.therapist_client_messages
  FOR EACH ROW EXECUTE FUNCTION public.notify_client_new_message();

-- 8. Therapist application status change → notify therapist (discoverability decision)
CREATE OR REPLACE FUNCTION public.notify_therapist_application_decision()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = OLD.status THEN RETURN NEW; END IF;
  IF NEW.status = 'approved' THEN
    PERFORM public._create_notification(
      NEW.user_id,
      'discoverability_decision',
      'Your application was approved',
      'You can now be discovered by clients in the marketplace.',
      '/therapist',
      jsonb_build_object('application_id', NEW.id, 'decision', 'approved')
    );
  ELSIF NEW.status = 'rejected' THEN
    PERFORM public._create_notification(
      NEW.user_id,
      'discoverability_decision',
      'Application update',
      COALESCE(NEW.rejection_reason, 'Please review your application details.'),
      '/therapist-pending',
      jsonb_build_object('application_id', NEW.id, 'decision', 'rejected')
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_therapist_application_decision ON public.therapist_applications;
CREATE TRIGGER trg_notify_therapist_application_decision
  AFTER UPDATE ON public.therapist_applications
  FOR EACH ROW EXECUTE FUNCTION public.notify_therapist_application_decision();

-- 9. updated_at trigger for prefs
CREATE OR REPLACE FUNCTION public._touch_notification_prefs()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

DROP TRIGGER IF EXISTS trg_touch_notification_prefs ON public.notification_preferences;
CREATE TRIGGER trg_touch_notification_prefs
  BEFORE UPDATE ON public.notification_preferences
  FOR EACH ROW EXECUTE FUNCTION public._touch_notification_prefs();
