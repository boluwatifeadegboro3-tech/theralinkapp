-- therapist_applications' INSERT policy only checked auth.uid() = user_id,
-- with no restriction on status/reviewed_at/reviewed_by — any user could
-- insert their own application row with status='approved' and forged
-- reviewer fields, polluting the admin review list and the founder
-- dashboard's approval count (the role grant itself is separately
-- gated and unaffected, but the audit trail isn't).
DROP POLICY IF EXISTS "Users can insert own applications" ON public.therapist_applications;
CREATE POLICY "Users can insert own applications"
ON public.therapist_applications FOR INSERT
WITH CHECK (
  auth.uid() = user_id
  AND status = 'pending'
  AND reviewed_at IS NULL
  AND reviewed_by IS NULL
);

-- moderator_sessions: a therapist could insert or update their own pending
-- session with an arbitrary rate_applied (no server-side link back to the
-- contracted rate_per_session on their circle_moderator_assignments row),
-- inflating their own pay before admin review. Now enforced both on
-- INSERT and UPDATE via WITH CHECK.
DROP POLICY IF EXISTS "Therapists can insert own sessions" ON public.moderator_sessions;
CREATE POLICY "Therapists can insert own sessions"
ON public.moderator_sessions FOR INSERT
WITH CHECK (
  auth.uid() = therapist_user_id
  AND status = 'pending'
  AND rate_applied = (
    SELECT rate_per_session FROM public.circle_moderator_assignments
    WHERE id = assignment_id AND therapist_user_id = auth.uid() AND status = 'active'
  )
);

DROP POLICY IF EXISTS "Therapists can update own pending sessions" ON public.moderator_sessions;
CREATE POLICY "Therapists can update own pending sessions"
ON public.moderator_sessions FOR UPDATE
USING (auth.uid() = therapist_user_id AND status = 'pending')
WITH CHECK (
  auth.uid() = therapist_user_id
  AND status = 'pending'
  AND rate_applied = (
    SELECT rate_per_session FROM public.circle_moderator_assignments
    WHERE id = assignment_id AND therapist_user_id = auth.uid() AND status = 'active'
  )
);

-- Admin console's role change did an unguarded delete-then-insert on
-- user_roles with no transaction — if the insert failed (bad role value,
-- transient error), the target user was left with zero rows in
-- user_roles (silently downgraded to default 'user' behaviour). A single
-- SECURITY DEFINER function call is atomic: if the insert raises, the
-- delete within the same call rolls back too.
CREATE OR REPLACE FUNCTION public.admin_set_user_role(
  p_user_id uuid,
  p_role app_role
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Not authorised' USING ERRCODE = '42501';
  END IF;

  DELETE FROM public.user_roles WHERE user_id = p_user_id;
  INSERT INTO public.user_roles (user_id, role) VALUES (p_user_id, p_role);
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_user_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_user_role(uuid, app_role) TO authenticated;

-- Client-limit enforcement existed only in send-client-invitation (and was
-- broken there by a wrong-column query, fixed separately). The reusable
-- invite-link RPCs (accept_invite_token, accept_client_invitation) never
-- checked it at all — a free-tier therapist sharing their reusable link
-- could onboard unlimited active clients, bypassing the plan cap entirely.
CREATE OR REPLACE FUNCTION public.therapist_has_client_capacity(p_therapist_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_limit integer;
  v_active_count integer;
BEGIN
  SELECT client_limit INTO v_limit
  FROM public.therapist_subscriptions
  WHERE therapist_id = p_therapist_id;

  IF v_limit IS NULL THEN
    v_limit := 3;
  END IF;

  IF v_limit >= 999999 THEN
    RETURN true;
  END IF;

  SELECT count(*) INTO v_active_count
  FROM public.therapist_clients
  WHERE therapist_user_id = p_therapist_id AND status = 'active';

  RETURN v_active_count < v_limit;
END;
$$;

REVOKE ALL ON FUNCTION public.therapist_has_client_capacity(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.therapist_has_client_capacity(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.accept_invite_token(p_token text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_therapist_id uuid;
  v_used_by uuid;
  v_relationship_id uuid;
  v_already_active boolean;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  SELECT t.therapist_user_id, t.used_by
    INTO v_therapist_id, v_used_by
  FROM public.therapist_invite_tokens t WHERE t.token = p_token FOR UPDATE;

  IF v_therapist_id IS NULL THEN RAISE EXCEPTION 'Invalid invite token'; END IF;
  IF v_used_by IS NOT NULL AND v_used_by <> auth.uid() THEN RAISE EXCEPTION 'Token already used'; END IF;

  IF NOT public.is_verified_therapist(v_therapist_id) THEN
    RAISE EXCEPTION 'Inviter is not a verified therapist';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.therapist_clients
    WHERE therapist_user_id = v_therapist_id AND client_user_id = auth.uid() AND status = 'active'
  ) INTO v_already_active;

  IF NOT v_already_active AND NOT public.therapist_has_client_capacity(v_therapist_id) THEN
    RAISE EXCEPTION 'This therapist has reached their client limit for their current plan';
  END IF;

  PERFORM public.ensure_own_profile();

  UPDATE public.therapist_invite_tokens SET used_by = auth.uid() WHERE token = p_token;

  IF v_used_by IS NULL THEN
    INSERT INTO public.therapist_invite_tokens (therapist_user_id)
    VALUES (v_therapist_id);
  END IF;

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (v_therapist_id, auth.uid(), 'active', now())
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET status='active', connected_at=COALESCE(public.therapist_clients.connected_at, now())
  RETURNING id INTO v_relationship_id;

  BEGIN
    INSERT INTO public.notifications (user_id, kind, title, body, route, data)
    VALUES (v_therapist_id, 'client_accepted_invite', 'Invitation accepted',
      'A client accepted your invitation.', '/therapist?tab=clients',
      jsonb_build_object('client_user_id', auth.uid(), 'therapist_client_id', v_relationship_id, 'legacy_token', p_token));
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  BEGIN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
    VALUES (auth.uid(), v_therapist_id, 'client', 'legacy_invitation_accepted');
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  RETURN v_therapist_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.accept_client_invitation(_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _email text;
  _inv public.client_invitations%ROWTYPE;
  _relationship_id uuid;
  _already_active boolean;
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
  IF NOT public.is_verified_therapist(_inv.therapist_user_id) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'inviter_not_verified_therapist');
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.therapist_clients
    WHERE therapist_user_id = _inv.therapist_user_id AND client_user_id = _uid AND status = 'active'
  ) INTO _already_active;

  IF NOT _already_active AND NOT public.therapist_has_client_capacity(_inv.therapist_user_id) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'client_limit_reached');
  END IF;

  PERFORM public.ensure_own_profile();

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (_inv.therapist_user_id, _uid, 'active', now())
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET status='active', connected_at=COALESCE(public.therapist_clients.connected_at, now())
  RETURNING id INTO _relationship_id;

  UPDATE public.client_invitations
     SET status='accepted', responded_at=now(), invited_user_id=_uid
   WHERE id=_inv.id;

  BEGIN
    INSERT INTO public.notifications (user_id, kind, title, body, route, data)
    VALUES (_inv.therapist_user_id, 'client_accepted_invite', 'Invitation accepted',
      'A client accepted your invitation.', '/therapist?tab=clients',
      jsonb_build_object('client_user_id', _uid, 'therapist_client_id', _relationship_id));
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  BEGIN
    INSERT INTO public.connection_history (client_user_id, therapist_user_id, initiator_role, event)
    VALUES (_uid, _inv.therapist_user_id, 'therapist', 'invitation_accepted');
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  RETURN jsonb_build_object('ok', true, 'therapist_user_id', _inv.therapist_user_id, 'therapist_client_id', _relationship_id);
END;
$$;

-- The "lapsed therapist locked to only their first N clients" billing rule
-- was enforced only in a React hook (useTherapistClientChat.ts), never in
-- the database — the actual message INSERT policies never checked
-- is_locked_by_billing, so a locked relationship could still exchange
-- messages via any direct API call.
DROP POLICY IF EXISTS "Clients can send messages to their therapist" ON public.therapist_client_messages;
CREATE POLICY "Clients can send messages to their therapist"
ON public.therapist_client_messages
FOR INSERT
TO authenticated
WITH CHECK (
  sender_id = auth.uid()
  AND EXISTS (
    SELECT 1
    FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_messages.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
      AND tc.messaging_disabled = false
      AND tc.is_locked_by_billing = false
  )
);

DROP POLICY IF EXISTS "Therapists can send messages to their clients" ON public.therapist_client_messages;
CREATE POLICY "Therapists can send messages to their clients"
ON public.therapist_client_messages
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_messages.therapist_client_id
    AND tc.therapist_user_id = auth.uid()
    AND tc.status = 'active'
    AND tc.is_locked_by_billing = false
  )
  AND sender_id = auth.uid()
);

-- verify-enterprise-payment's "does this user already have an org" check
-- and its org-creation insert aren't atomic — two concurrent calls with
-- the same paid sessionId (a double-tap, or a reloaded success page)
-- could both pass the check before either insert completes, creating two
-- organizations + two licenses for one Stripe payment. A partial unique
-- index turns the race into a constraint violation the function can catch
-- and recover from (see the edge function change alongside this migration).
CREATE UNIQUE INDEX IF NOT EXISTS idx_organization_members_one_admin_org_per_user
  ON public.organization_members (user_id)
  WHERE role = 'admin';
