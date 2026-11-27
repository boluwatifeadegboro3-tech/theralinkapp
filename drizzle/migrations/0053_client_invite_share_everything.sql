ALTER TABLE public.user_preferences ADD COLUMN IF NOT EXISTS share_everything_with_therapist boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.apply_share_everything_default()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.user_preferences WHERE user_id = NEW.user_id AND share_everything_with_therapist) THEN
    IF TG_TABLE_NAME = 'reflections' THEN NEW.shared_with_therapist := true;
    ELSE NEW.is_shared_with_therapist := true; END IF;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.apply_share_everything_default() FROM public, anon, authenticated;
DROP TRIGGER IF EXISTS trg_share_everything_check_ins ON public.check_ins;
CREATE TRIGGER trg_share_everything_check_ins BEFORE INSERT ON public.check_ins FOR EACH ROW EXECUTE FUNCTION public.apply_share_everything_default();
DROP TRIGGER IF EXISTS trg_share_everything_reflections ON public.reflections;
CREATE TRIGGER trg_share_everything_reflections BEFORE INSERT ON public.reflections FOR EACH ROW EXECUTE FUNCTION public.apply_share_everything_default();
DROP TRIGGER IF EXISTS trg_share_everything_tool_entries ON public.user_tool_entries;
CREATE TRIGGER trg_share_everything_tool_entries BEFORE INSERT ON public.user_tool_entries FOR EACH ROW EXECUTE FUNCTION public.apply_share_everything_default();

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

  -- The client agreed to share their full history when sending the invite.
  INSERT INTO public.user_preferences (user_id, share_everything_with_therapist, ai_toolkit_sharing_enabled)
  VALUES (_inv.client_user_id, true, true)
  ON CONFLICT (user_id) DO UPDATE SET share_everything_with_therapist = true, ai_toolkit_sharing_enabled = true;
  UPDATE public.check_ins SET is_shared_with_therapist = true WHERE user_id = _inv.client_user_id AND is_shared_with_therapist IS DISTINCT FROM true;
  UPDATE public.reflections SET shared_with_therapist = true WHERE user_id = _inv.client_user_id AND shared_with_therapist IS DISTINCT FROM true;
  UPDATE public.user_tool_entries SET is_shared_with_therapist = true WHERE user_id = _inv.client_user_id AND is_shared_with_therapist IS DISTINCT FROM true;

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