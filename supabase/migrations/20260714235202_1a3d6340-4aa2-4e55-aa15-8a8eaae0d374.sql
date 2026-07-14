
-- 1) agenda_templates: ensure only admins + assigned active moderators can SELECT
DROP POLICY IF EXISTS "Admins and assigned moderators can view agenda templates" ON public.agenda_templates;
DROP POLICY IF EXISTS "Admins can manage agenda templates" ON public.agenda_templates;

ALTER TABLE public.agenda_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage agenda templates"
ON public.agenda_templates
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Assigned moderators can view agenda templates"
ON public.agenda_templates
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::app_role)
  OR EXISTS (
    SELECT 1
    FROM public.circles c
    JOIN public.circle_moderator_assignments cma ON cma.circle_id = c.id
    WHERE c.agenda_template_id = agenda_templates.id
      AND cma.therapist_user_id = auth.uid()
      AND cma.status = 'active'
  )
);

REVOKE ALL ON public.agenda_templates FROM anon;
GRANT SELECT ON public.agenda_templates TO authenticated;
GRANT ALL ON public.agenda_templates TO service_role;

-- 2) client_invitations: enforce verified therapist on accept RPC
CREATE OR REPLACE FUNCTION public.accept_client_invitation(_token text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _email text;
  _inv public.client_invitations%ROWTYPE;
  _relationship_id uuid;
  _client_name text;
BEGIN
  IF _uid IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'unauthenticated');
  END IF;

  SELECT email INTO _email FROM auth.users WHERE id = _uid;

  SELECT * INTO _inv FROM public.client_invitations WHERE token = _token FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found'); END IF;
  IF _inv.status <> 'pending' THEN RETURN jsonb_build_object('ok', false, 'error', _inv.status); END IF;
  IF _inv.expires_at < now() THEN
    UPDATE public.client_invitations SET status='expired', responded_at=COALESCE(responded_at, now()) WHERE id=_inv.id;
    RETURN jsonb_build_object('ok', false, 'error', 'expired');
  END IF;
  IF lower(_inv.invited_email) <> lower(_email) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'email_mismatch');
  END IF;

  -- Require the inviter to hold a verified therapist/admin role in user_roles.
  -- Self-editable profile fields (intent_role, professional_title, therapist_bio,
  -- therapist_verified when writable by owner) are NOT accepted as proof.
  IF NOT public.is_verified_therapist(_inv.therapist_user_id) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'inviter_not_verified_therapist');
  END IF;

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (_inv.therapist_user_id, _uid, 'active', now())
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET status='active', connected_at=COALESCE(public.therapist_clients.connected_at, now())
  RETURNING id INTO _relationship_id;

  UPDATE public.client_invitations
     SET status='accepted', responded_at=now(), invited_user_id=_uid
   WHERE id=_inv.id;

  SELECT COALESCE(public_display_name, nickname, email, 'A client') INTO _client_name
  FROM public.profiles WHERE id=_uid;

  BEGIN
    INSERT INTO public.notifications (user_id, kind, title, body, route, data)
    VALUES (_inv.therapist_user_id, 'client_accepted_invite', 'Invitation accepted',
      COALESCE(_client_name, 'A client') || ' accepted your invitation.',
      '/therapist?tab=clients',
      jsonb_build_object('invitation_id', _inv.id, 'client_user_id', _uid, 'therapist_client_id', _relationship_id));
  EXCEPTION WHEN OTHERS THEN NULL; END;

  BEGIN
    DELETE FROM public.notifications
     WHERE user_id=_uid AND kind='therapist_invitation'
       AND (route='/invite/'||_token OR route='/invitations'
            OR data->>'invitation_id'=_inv.id::text OR body ILIKE '%'||_token||'%');
  EXCEPTION WHEN OTHERS THEN NULL; END;

  BEGIN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
    VALUES (_uid, _inv.therapist_user_id, 'client', 'invitation_accepted');
  EXCEPTION WHEN OTHERS THEN NULL; END;

  RETURN jsonb_build_object('ok', true, 'therapist_client_id', _relationship_id, 'therapist_user_id', _inv.therapist_user_id);
END;
$function$;

-- 3) therapist_client_video_sessions: consistent session-lifecycle checks
DROP POLICY IF EXISTS "Clients can view video sessions with their therapist" ON public.therapist_client_video_sessions;
DROP POLICY IF EXISTS "Clients can update video sessions with their therapist" ON public.therapist_client_video_sessions;

CREATE POLICY "Clients can view video sessions with their therapist"
ON public.therapist_client_video_sessions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
  )
  AND status = ANY (ARRAY['scheduled','in_progress','completed'])
  AND status <> ALL (ARRAY['cancelled','no_show','deleted'])
);

CREATE POLICY "Clients can update video sessions with their therapist"
ON public.therapist_client_video_sessions
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
  )
  AND status = ANY (ARRAY['scheduled','in_progress'])
  AND status <> ALL (ARRAY['cancelled','no_show','deleted','completed'])
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
  )
  AND status = ANY (ARRAY['scheduled','in_progress'])
  AND status <> ALL (ARRAY['cancelled','no_show','deleted','completed'])
);
