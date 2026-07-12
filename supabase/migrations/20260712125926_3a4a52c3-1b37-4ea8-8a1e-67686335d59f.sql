
-- Verified therapist gate: require role or admin, OR verified profile flag.
CREATE OR REPLACE FUNCTION public.is_verified_therapist(_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((
    SELECT true FROM public.user_roles
     WHERE user_id = _uid AND role IN ('therapist','admin')
     LIMIT 1
  ), false)
  OR COALESCE((
    SELECT therapist_verified FROM public.profiles WHERE id = _uid
  ), false);
$$;

-- 1. Tighten client_invitations RLS: require verified therapist.
DROP POLICY IF EXISTS "Therapists manage their own invitations" ON public.client_invitations;
CREATE POLICY "Therapists manage their own invitations"
ON public.client_invitations
FOR ALL
TO authenticated
USING (auth.uid() = therapist_user_id AND public.is_verified_therapist(auth.uid()))
WITH CHECK (auth.uid() = therapist_user_id AND public.is_verified_therapist(auth.uid()));

-- 2. Gate invitation acceptance functions to only create relationships when the inviter is a verified therapist.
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

  -- Refuse to create a therapist_clients relationship unless the inviter is a verified therapist.
  IF NOT public.is_verified_therapist(_inv.therapist_user_id) THEN
    UPDATE public.client_invitations SET status='cancelled', responded_at=now() WHERE id=_inv.id;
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

  INSERT INTO public.notifications (user_id, kind, title, body, route, data)
  VALUES (_inv.therapist_user_id, 'client_accepted_invite', 'Invitation accepted',
    COALESCE(_client_name, 'A client') || ' accepted your invitation.',
    '/therapist?tab=clients',
    jsonb_build_object('invitation_id', _inv.id, 'client_user_id', _uid, 'therapist_client_id', _relationship_id));

  DELETE FROM public.notifications
   WHERE user_id=_uid AND kind='therapist_invitation'
     AND (route='/invite/'||_token OR route='/invitations'
          OR data->>'invitation_id'=_inv.id::text OR body ILIKE '%'||_token||'%');

  INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
  VALUES (_uid, _inv.therapist_user_id, 'client', 'invitation_accepted');

  RETURN jsonb_build_object('ok', true, 'therapist_client_id', _relationship_id, 'therapist_user_id', _inv.therapist_user_id);
END;
$function$;

CREATE OR REPLACE FUNCTION public.accept_invite_token(p_token text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_therapist_id uuid;
  v_used_by uuid;
  v_expires_at timestamptz;
  v_relationship_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  SELECT t.therapist_user_id, t.used_by, t.expires_at
    INTO v_therapist_id, v_used_by, v_expires_at
  FROM public.therapist_invite_tokens t WHERE t.token=p_token FOR UPDATE;

  IF v_therapist_id IS NULL THEN RAISE EXCEPTION 'Invalid invite token'; END IF;
  IF v_used_by IS NOT NULL AND v_used_by <> auth.uid() THEN RAISE EXCEPTION 'Token already used'; END IF;
  IF v_expires_at < now() THEN RAISE EXCEPTION 'Token expired'; END IF;

  IF NOT public.is_verified_therapist(v_therapist_id) THEN
    RAISE EXCEPTION 'Inviter is not a verified therapist';
  END IF;

  UPDATE public.therapist_invite_tokens SET used_by=auth.uid() WHERE token=p_token;

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (v_therapist_id, auth.uid(), 'active', now())
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET status='active', connected_at=COALESCE(public.therapist_clients.connected_at, now())
  RETURNING id INTO v_relationship_id;

  INSERT INTO public.notifications (user_id, kind, title, body, route, data)
  VALUES (v_therapist_id, 'client_accepted_invite', 'Invitation accepted',
    'A client accepted your invitation.', '/therapist?tab=clients',
    jsonb_build_object('client_user_id', auth.uid(), 'therapist_client_id', v_relationship_id, 'legacy_token', p_token));

  INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
  VALUES (auth.uid(), v_therapist_id, 'client', 'legacy_invitation_accepted');

  RETURN v_therapist_id;
END;
$function$;

-- 3. therapist_client_messages: add WITH CHECK restricting recipient updates to read_at only (immutable other columns).
DROP POLICY IF EXISTS "Recipients can mark messages as read" ON public.therapist_client_messages;
CREATE POLICY "Recipients can mark messages as read"
ON public.therapist_client_messages
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
     WHERE tc.id = therapist_client_messages.therapist_client_id
       AND tc.status = 'active'
       AND (tc.therapist_user_id = auth.uid() OR tc.client_user_id = auth.uid())
  ) AND sender_id <> auth.uid()
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
     WHERE tc.id = therapist_client_messages.therapist_client_id
       AND tc.status = 'active'
       AND (tc.therapist_user_id = auth.uid() OR tc.client_user_id = auth.uid())
  ) AND sender_id <> auth.uid()
);

-- Trigger to lock all columns except read_at on recipient updates.
CREATE OR REPLACE FUNCTION public.enforce_therapist_client_messages_readonly()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.content IS DISTINCT FROM OLD.content
     OR NEW.sender_id IS DISTINCT FROM OLD.sender_id
     OR NEW.therapist_client_id IS DISTINCT FROM OLD.therapist_client_id
     OR NEW.created_at IS DISTINCT FROM OLD.created_at
     OR NEW.risk_flagged IS DISTINCT FROM OLD.risk_flagged
     OR NEW.risk_terms IS DISTINCT FROM OLD.risk_terms THEN
    RAISE EXCEPTION 'Only read_at may be updated on therapist_client_messages';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_therapist_client_messages_readonly ON public.therapist_client_messages;
CREATE TRIGGER trg_therapist_client_messages_readonly
BEFORE UPDATE ON public.therapist_client_messages
FOR EACH ROW
WHEN (current_setting('role', true) <> 'service_role')
EXECUTE FUNCTION public.enforce_therapist_client_messages_readonly();

-- 4. safeguarding_alerts: restrict therapist UPDATE to review-only field changes.
DROP POLICY IF EXISTS "Therapists update their alerts" ON public.safeguarding_alerts;
CREATE POLICY "Therapists update their alerts"
ON public.safeguarding_alerts
FOR UPDATE
TO authenticated
USING (therapist_user_id = auth.uid())
WITH CHECK (therapist_user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.enforce_safeguarding_alerts_immutable_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.therapist_user_id IS DISTINCT FROM OLD.therapist_user_id
     OR NEW.client_user_id IS DISTINCT FROM OLD.client_user_id
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Cannot reassign safeguarding alert ownership';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_safeguarding_alerts_immutable ON public.safeguarding_alerts;
CREATE TRIGGER trg_safeguarding_alerts_immutable
BEFORE UPDATE ON public.safeguarding_alerts
FOR EACH ROW
WHEN (current_setting('role', true) <> 'service_role')
EXECUTE FUNCTION public.enforce_safeguarding_alerts_immutable_fields();
