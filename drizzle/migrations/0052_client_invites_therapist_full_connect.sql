CREATE OR REPLACE FUNCTION public._connect_client_invite(_inv_id uuid, _uid uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE _inv public.client_therapist_invites%ROWTYPE; _rel uuid; _name text;
BEGIN
  SELECT * INTO _inv FROM public.client_therapist_invites WHERE id = _inv_id FOR UPDATE;
  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at, settings)
  VALUES (_uid, _inv.client_user_id, 'active', now(),
          jsonb_build_object('invited_by_client', true, 'client_share_consent_at', _inv.created_at))
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET status='active', connected_at=COALESCE(public.therapist_clients.connected_at, now()),
     settings = COALESCE(public.therapist_clients.settings,'{}'::jsonb) || jsonb_build_object('invited_by_client', true, 'client_share_consent_at', _inv.created_at)
  RETURNING id INTO _rel;
  UPDATE public.client_therapist_invites SET status='accepted', accepted_at=now(), accepted_by_user_id=_uid WHERE id=_inv.id;
  SELECT COALESCE(public_display_name, nickname, 'Your therapist') INTO _name FROM public.profiles WHERE id=_uid;
  BEGIN
    INSERT INTO public.notifications (user_id, kind, title, body, route, data)
    VALUES (_inv.client_user_id, 'therapist_accepted_invite', 'Your therapist joined',
      COALESCE(_name,'Your therapist') || ' accepted your invitation on Theralink.', '/my-therapist',
      jsonb_build_object('therapist_user_id', _uid, 'therapist_client_id', _rel));
  EXCEPTION WHEN OTHERS THEN NULL; END;
  BEGIN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
    VALUES (_inv.client_user_id, _uid, 'client', 'client_invitation_accepted');
  EXCEPTION WHEN OTHERS THEN NULL; END;
  RETURN _rel;
END $$;
REVOKE EXECUTE ON FUNCTION public._connect_client_invite(uuid, uuid) FROM public, anon, authenticated;

CREATE OR REPLACE FUNCTION public.accept_client_therapist_invite(_token text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE _uid uuid := auth.uid(); _inv public.client_therapist_invites%ROWTYPE; _rel uuid;
BEGIN
  IF _uid IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'unauthenticated'); END IF;
  SELECT * INTO _inv FROM public.client_therapist_invites WHERE token = _token FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found'); END IF;
  IF _inv.status = 'accepted' AND _inv.accepted_by_user_id = _uid THEN
    RETURN jsonb_build_object('ok', true, 'already', true, 'client_user_id', _inv.client_user_id);
  END IF;
  IF _inv.client_user_id = _uid THEN RETURN jsonb_build_object('ok', false, 'error', 'own_invite'); END IF;
  IF _inv.status = 'awaiting_approval' AND _inv.accepted_by_user_id IS DISTINCT FROM _uid THEN
    RETURN jsonb_build_object('ok', false, 'error', 'accepted');
  END IF;
  IF _inv.status NOT IN ('pending', 'sent', 'awaiting_approval') THEN
    RETURN jsonb_build_object('ok', false, 'error', _inv.status);
  END IF;
  IF NOT public.is_verified_therapist(_uid) THEN
    UPDATE public.client_therapist_invites SET status='awaiting_approval', accepted_by_user_id=_uid WHERE id=_inv.id;
    RETURN jsonb_build_object('ok', false, 'error', 'awaiting_approval');
  END IF;
  PERFORM public.ensure_own_profile();
  _rel := public._connect_client_invite(_inv.id, _uid);
  RETURN jsonb_build_object('ok', true, 'client_user_id', _inv.client_user_id, 'therapist_client_id', _rel);
END $$;

CREATE OR REPLACE FUNCTION public.connect_held_client_invites()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE r record;
BEGIN
  IF NEW.role IN ('therapist'::app_role, 'admin'::app_role) THEN
    FOR r IN SELECT id FROM public.client_therapist_invites
             WHERE status='awaiting_approval' AND accepted_by_user_id = NEW.user_id LOOP
      PERFORM public._connect_client_invite(r.id, NEW.user_id);
    END LOOP;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.connect_held_client_invites() FROM public, anon, authenticated;
DROP TRIGGER IF EXISTS trg_connect_held_client_invites ON public.user_roles;
CREATE TRIGGER trg_connect_held_client_invites AFTER INSERT ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.connect_held_client_invites();