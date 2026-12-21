CREATE OR REPLACE FUNCTION public.therapist_has_client_capacity(p_therapist_id uuid)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_limit integer;
  v_active_count integer;
BEGIN
  SELECT client_limit INTO v_limit FROM public.therapist_subscriptions WHERE therapist_id = p_therapist_id;
  IF v_limit IS NULL THEN v_limit := 3; END IF;
  IF v_limit >= 999999 THEN RETURN true; END IF;
  -- Example clients never use a place.
  SELECT count(*) INTO v_active_count FROM public.therapist_clients
  WHERE therapist_user_id = p_therapist_id AND status = 'active' AND is_demo IS NOT TRUE;
  RETURN v_active_count < v_limit;
END;
$function$;

CREATE OR REPLACE FUNCTION public.notify_client_new_message()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  _client_id UUID;
  _therapist_id UUID;
BEGIN
  IF NEW.risk_flagged THEN RETURN NEW; END IF;
  SELECT client_user_id, therapist_user_id INTO _client_id, _therapist_id
  FROM public.therapist_clients WHERE id = NEW.therapist_client_id;
  IF _client_id IS NULL THEN RETURN NEW; END IF;
  IF NEW.sender_id = _therapist_id THEN
    PERFORM public._create_notification(
      _client_id, 'therapist_message', 'New message from your therapist', LEFT(NEW.content, 120),
      '/my-therapist?thread=' || NEW.therapist_client_id::text,
      jsonb_build_object('therapist_client_id', NEW.therapist_client_id, 'message_id', NEW.id));
  ELSIF NEW.sender_id = _client_id AND _therapist_id IS NOT NULL THEN
    -- Opens the conversation itself; the old client page refused the relationship id.
    PERFORM public._create_notification(
      _therapist_id, 'client_message', 'New message from a client', LEFT(NEW.content, 120),
      '/therapist?chat=' || NEW.therapist_client_id::text,
      jsonb_build_object('therapist_client_id', NEW.therapist_client_id, 'client_id', _client_id, 'message_id', NEW.id));
  END IF;
  RETURN NEW;
END;
$function$;

UPDATE public.notifications
   SET route = '/therapist?chat=' || (data->>'therapist_client_id')
 WHERE kind = 'client_message' AND route LIKE '/therapist/client/%' AND data ? 'therapist_client_id';

CREATE OR REPLACE FUNCTION public._note_client_invite_waiting(_therapist uuid, _client uuid)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _name text;
BEGIN
  IF _therapist IS NULL OR _client IS NULL THEN RETURN; END IF;
  IF EXISTS (SELECT 1 FROM public.notifications WHERE user_id = _therapist AND kind = 'client_invite_waiting'
      AND data->>'client_user_id' = _client::text AND created_at > now() - interval '24 hours') THEN RETURN; END IF;
  SELECT NULLIF(trim(nickname), '') INTO _name FROM public.profiles WHERE id = _client;
  INSERT INTO public.notifications (user_id, kind, title, body, route, data)
  VALUES (_therapist, 'client_invite_waiting', 'An invitation is waiting for you',
    COALESCE(_name, 'A client') || ' invited you to connect, but your client list is full. The invitation stays open, and you can accept it as soon as there is room.',
    '/therapist?tab=clients', jsonb_build_object('client_user_id', _client));
EXCEPTION WHEN OTHERS THEN NULL;
END $function$;
REVOKE ALL ON FUNCTION public._note_client_invite_waiting(uuid, uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.accept_client_therapist_invite(_token text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _uid uuid:=auth.uid(); _inv client_therapist_invites%ROWTYPE; _rel uuid;
BEGIN
 IF _uid IS NULL THEN RETURN jsonb_build_object('ok',false,'error','unauthenticated'); END IF;
 SELECT * INTO _inv FROM client_therapist_invites WHERE token=_token FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('ok',false,'error','not_found'); END IF;
 IF _inv.client_user_id=_uid THEN RETURN jsonb_build_object('ok',false,'error','own_invite'); END IF;
 IF NOT EXISTS(SELECT 1 FROM auth.users WHERE id=_uid AND lower(email)=_inv.therapist_email AND email_confirmed_at IS NOT NULL) THEN RETURN jsonb_build_object('ok',false,'error','invited_email_required'); END IF;
 IF NOT EXISTS(SELECT 1 FROM client_sharing_agreements WHERE id=_inv.sharing_agreement_id AND client_user_id=_inv.client_user_id AND revoked_at IS NULL) THEN RETURN jsonb_build_object('ok',false,'error','agreement_required'); END IF;
 IF _inv.status='accepted' AND _inv.accepted_by_user_id=_uid THEN RETURN jsonb_build_object('ok',true,'already',true,'client_user_id',_inv.client_user_id); END IF;
 IF _inv.status NOT IN ('pending','sent','awaiting_approval') THEN RETURN jsonb_build_object('ok',false,'error',_inv.status); END IF;
 IF _inv.status='awaiting_approval' AND _inv.accepted_by_user_id IS DISTINCT FROM _uid THEN RETURN jsonb_build_object('ok',false,'error','accepted'); END IF;
 IF NOT is_verified_therapist(_uid) THEN
 UPDATE client_therapist_invites SET status='awaiting_approval',accepted_by_user_id=_uid WHERE id=_inv.id;
 RETURN jsonb_build_object('ok',false,'error','awaiting_approval');
 END IF;
 -- List full: the invitation stays open and the therapist gets their own notice about it.
 IF public._client_connection_blocked(_uid, _inv.client_user_id) THEN
  PERFORM public._note_client_invite_waiting(_uid, _inv.client_user_id);
  RETURN jsonb_build_object('ok',false,'error','client_limit_reached');
 END IF;
 PERFORM ensure_own_profile();
 _rel:=_connect_client_invite(_inv.id,_uid);
 RETURN jsonb_build_object('ok',true,'client_user_id',_inv.client_user_id,'therapist_client_id',_rel);
END $function$;

-- Example client: an imaginary person, never emailed, removable with dismiss_demo_client.
CREATE OR REPLACE FUNCTION public.add_example_client(p_name text, p_email text DEFAULT NULL)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _name text := left(NULLIF(trim(regexp_replace(COALESCE(p_name, ''), '\s+', ' ', 'g')), ''), 80);
  _ext uuid; _rel uuid;
BEGIN
  IF _uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'unauthenticated'); END IF;
  IF NOT (public.is_verified_therapist(_uid) OR public.has_role(_uid, 'admin')) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'forbidden');
  END IF;
  PERFORM 1 FROM public.profiles WHERE id = _uid FOR UPDATE;
  SELECT tc.id, tc.external_client_id INTO _rel, _ext FROM public.therapist_clients tc
   WHERE tc.therapist_user_id = _uid AND tc.is_demo IS TRUE AND tc.external_client_id IS NOT NULL LIMIT 1;
  IF _rel IS NOT NULL THEN
    RETURN jsonb_build_object('ok', true, 'already', true, 'client_id', _ext, 'therapist_client_id', _rel);
  END IF;
  _name := COALESCE(_name, 'Ella Morgan');
  -- The typed address is kept only as a note, so nothing can ever be sent to it.
  INSERT INTO public.external_clients (therapist_user_id, display_name, email, notes, is_demo)
  VALUES (_uid, _name, NULL,
    'Example client. This person is imaginary and no email is ever sent.' ||
    CASE WHEN NULLIF(trim(COALESCE(p_email, '')), '') IS NOT NULL THEN ' Address you typed: ' || left(trim(p_email), 200) ELSE '' END,
    true)
  RETURNING id INTO _ext;
  INSERT INTO public.therapist_clients (therapist_user_id, external_client_id, status, connected_at, is_demo)
  VALUES (_uid, _ext, 'active', now(), true)
  RETURNING id INTO _rel;
  BEGIN
    INSERT INTO public.notifications (user_id, kind, title, body, route, data)
    VALUES (_uid, 'client_accepted_invite', 'Invitation accepted',
      _name || ' (example client) accepted your invitation. No email was sent.',
      '/therapist?tab=workspace&client=' || _ext::text, jsonb_build_object('example', true, 'therapist_client_id', _rel));
  EXCEPTION WHEN OTHERS THEN NULL;
  END;
  RETURN jsonb_build_object('ok', true, 'client_id', _ext, 'therapist_client_id', _rel);
END $function$;
REVOKE ALL ON FUNCTION public.add_example_client(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.add_example_client(text, text) TO authenticated;

ALTER TABLE public.session_agenda_items DROP CONSTRAINT IF EXISTS session_agenda_items_text_check;
ALTER TABLE public.session_agenda_items ADD CONSTRAINT session_agenda_items_text_check
  CHECK (length(trim(text)) >= 1 AND length(trim(text)) <= 1200);

CREATE OR REPLACE FUNCTION public.get_connected_therapist_details(p_therapist_user_id uuid)
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  SELECT jsonb_build_object(
    'display_name', COALESCE(NULLIF(p.public_display_name, ''), NULLIF(p.nickname, '')),
    'avatar_url', COALESCE(NULLIF(p.public_photo_url, ''), NULLIF(p.therapist_avatar_url, '')),
    'bio', COALESCE(NULLIF(p.public_bio, ''), NULLIF(p.therapist_bio, '')),
    'modality', NULLIF(p.public_modality, ''),
    'pronouns', NULLIF(p.public_pronouns, ''),
    'region', NULLIF(p.public_region, ''),
    'languages', COALESCE(to_jsonb(p.public_languages), '[]'::jsonb),
    'focus_areas', COALESCE(to_jsonb(p.public_focus_areas), '[]'::jsonb),
    'session_format', NULLIF(p.public_session_format, ''),
    'qualifications', COALESCE(to_jsonb(p.public_qualifications), '[]'::jsonb),
    'years_experience', p.public_years_experience,
    'how_i_work', NULLIF(p.therapist_how_i_work, ''),
    'verified', COALESCE(p.therapist_verified, false))
  FROM public.profiles p
  WHERE p.id = p_therapist_user_id
    AND EXISTS (SELECT 1 FROM public.therapist_clients tc
      WHERE tc.therapist_user_id = p_therapist_user_id AND tc.client_user_id = auth.uid() AND tc.status = 'active');
$function$;
REVOKE ALL ON FUNCTION public.get_connected_therapist_details(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_connected_therapist_details(uuid) TO authenticated;