
-- Verify: read invitation by token, join therapist profile info
CREATE OR REPLACE FUNCTION public.verify_client_invitation(_token TEXT)
RETURNS TABLE (
  invitation_id UUID,
  therapist_user_id UUID,
  therapist_display_name TEXT,
  therapist_photo_url TEXT,
  therapist_modality TEXT,
  invited_email TEXT,
  message TEXT,
  status TEXT,
  expires_at TIMESTAMPTZ
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    ci.id,
    ci.therapist_user_id,
    COALESCE(p.public_display_name, p.nickname, 'Your therapist')::text,
    p.public_photo_url::text,
    NULL::text,
    ci.invited_email,
    ci.message,
    CASE
      WHEN ci.status = 'pending' AND ci.expires_at < now() THEN 'expired'
      ELSE ci.status
    END,
    ci.expires_at
  FROM public.client_invitations ci
  LEFT JOIN public.profiles p ON p.id = ci.therapist_user_id
  WHERE ci.token = _token
  LIMIT 1;
END;
$$;

GRANT EXECUTE ON FUNCTION public.verify_client_invitation(TEXT) TO anon, authenticated;

-- Accept: mark accepted, ensure therapist_clients row exists
CREATE OR REPLACE FUNCTION public.accept_client_invitation(_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid UUID := auth.uid();
  _email TEXT;
  _inv RECORD;
BEGIN
  IF _uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'unauthenticated');
  END IF;

  SELECT email INTO _email FROM auth.users WHERE id = _uid;

  SELECT * INTO _inv FROM public.client_invitations WHERE token = _token FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_found');
  END IF;

  IF _inv.status <> 'pending' THEN
    RETURN jsonb_build_object('ok', false, 'error', _inv.status);
  END IF;

  IF _inv.expires_at < now() THEN
    UPDATE public.client_invitations SET status = 'expired' WHERE id = _inv.id;
    RETURN jsonb_build_object('ok', false, 'error', 'expired');
  END IF;

  IF lower(_email) <> lower(_inv.invited_email) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'email_mismatch');
  END IF;

  UPDATE public.client_invitations
     SET status = 'accepted',
         responded_at = now(),
         invited_user_id = _uid
   WHERE id = _inv.id;

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (_inv.therapist_user_id, _uid, 'active', now())
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET status = 'active', connected_at = COALESCE(public.therapist_clients.connected_at, now());

  INSERT INTO public.notifications (user_id, kind, title, body, route)
  VALUES (_inv.therapist_user_id, 'client_accepted_invite',
          'Invitation accepted',
          'A client has accepted your invitation.',
          '/therapist?tab=clients');

  RETURN jsonb_build_object('ok', true, 'therapist_user_id', _inv.therapist_user_id);
END;
$$;

GRANT EXECUTE ON FUNCTION public.accept_client_invitation(TEXT) TO authenticated;

-- Decline
CREATE OR REPLACE FUNCTION public.decline_client_invitation(_token TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid UUID := auth.uid();
  _email TEXT;
  _inv RECORD;
BEGIN
  IF _uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'unauthenticated');
  END IF;
  SELECT email INTO _email FROM auth.users WHERE id = _uid;
  SELECT * INTO _inv FROM public.client_invitations WHERE token = _token FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_found');
  END IF;
  IF _inv.status <> 'pending' THEN
    RETURN jsonb_build_object('ok', false, 'error', _inv.status);
  END IF;
  IF lower(_email) <> lower(_inv.invited_email) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'email_mismatch');
  END IF;

  UPDATE public.client_invitations
     SET status = 'declined', responded_at = now(), invited_user_id = _uid
   WHERE id = _inv.id;

  RETURN jsonb_build_object('ok', true);
END;
$$;

GRANT EXECUTE ON FUNCTION public.decline_client_invitation(TEXT) TO authenticated;

-- Ensure a unique constraint exists for the ON CONFLICT above
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'therapist_clients_therapist_client_unique'
  ) THEN
    ALTER TABLE public.therapist_clients
      ADD CONSTRAINT therapist_clients_therapist_client_unique
      UNIQUE (therapist_user_id, client_user_id);
  END IF;
END $$;

-- Trigger: when a session_request is inserted, notify the therapist
CREATE OR REPLACE FUNCTION public.notify_therapist_session_request()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _therapist_user_id UUID;
  _client_user_id UUID;
  _client_name TEXT;
BEGIN
  SELECT tc.therapist_user_id, tc.client_user_id
    INTO _therapist_user_id, _client_user_id
  FROM public.therapist_clients tc
  WHERE tc.id = NEW.therapist_client_id;

  IF _therapist_user_id IS NULL THEN
    RETURN NEW;
  END IF;

  SELECT COALESCE(p.nickname, p.public_display_name, 'A client')
    INTO _client_name
  FROM public.profiles p
  WHERE p.id = _client_user_id;

  INSERT INTO public.notifications (user_id, kind, title, body, route, data)
  VALUES (
    _therapist_user_id,
    'session_request',
    'New session request',
    _client_name || ' requested a session on ' || to_char(NEW.proposed_time, 'Mon DD, HH24:MI'),
    '/therapist?tab=requests&request=' || NEW.id::text,
    jsonb_build_object('requestId', NEW.id, 'clientUserId', _client_user_id, 'proposedTime', NEW.proposed_time)
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_therapist_session_request ON public.session_requests;
CREATE TRIGGER trg_notify_therapist_session_request
AFTER INSERT ON public.session_requests
FOR EACH ROW EXECUTE FUNCTION public.notify_therapist_session_request();
