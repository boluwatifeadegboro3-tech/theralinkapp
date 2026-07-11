-- ─── client_invitations table ─────────────────────────────────────────
CREATE TABLE public.client_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  invited_email text NOT NULL,
  invited_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  token text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','accepted','declined','expired','cancelled')),
  message text,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '14 days'),
  created_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz
);

-- Normalise emails always to lowercase
CREATE OR REPLACE FUNCTION public.client_invitations_lowercase_email()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.invited_email := lower(trim(NEW.invited_email));
  RETURN NEW;
END $$;

CREATE TRIGGER client_invitations_lowercase_email_trg
  BEFORE INSERT OR UPDATE OF invited_email ON public.client_invitations
  FOR EACH ROW EXECUTE FUNCTION public.client_invitations_lowercase_email();

-- One pending invite per therapist+email
CREATE UNIQUE INDEX client_invitations_unique_pending
  ON public.client_invitations (therapist_user_id, invited_email)
  WHERE status = 'pending';

CREATE INDEX client_invitations_invited_user_idx
  ON public.client_invitations (invited_user_id) WHERE invited_user_id IS NOT NULL;
CREATE INDEX client_invitations_email_status_idx
  ON public.client_invitations (invited_email, status);

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.client_invitations TO authenticated;
GRANT ALL ON public.client_invitations TO service_role;

-- RLS
ALTER TABLE public.client_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Therapists manage their own invitations"
  ON public.client_invitations FOR ALL
  TO authenticated
  USING (auth.uid() = therapist_user_id)
  WITH CHECK (auth.uid() = therapist_user_id);

CREATE POLICY "Invited users can view their invitations"
  ON public.client_invitations FOR SELECT
  TO authenticated
  USING (
    invited_user_id = auth.uid()
    OR lower(invited_email) = lower((SELECT email FROM auth.users WHERE id = auth.uid()))
  );

-- ─── verify_client_invitation ─────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.verify_client_invitation(_token text)
RETURNS TABLE (
  invitation_id uuid,
  therapist_user_id uuid,
  therapist_display_name text,
  therapist_photo_url text,
  therapist_modality text,
  invited_email text,
  message text,
  status text,
  expires_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    ci.id,
    ci.therapist_user_id,
    COALESCE(p.public_display_name, p.nickname, 'Your therapist') AS therapist_display_name,
    p.public_photo_url,
    p.public_modality,
    ci.invited_email,
    ci.message,
    CASE
      WHEN ci.status = 'pending' AND ci.expires_at < now() THEN 'expired'
      ELSE ci.status
    END AS status,
    ci.expires_at
  FROM public.client_invitations ci
  LEFT JOIN public.profiles p ON p.id = ci.therapist_user_id
  WHERE ci.token = _token
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.verify_client_invitation(text) TO anon, authenticated;

-- ─── accept_client_invitation ────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.accept_client_invitation(_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invite public.client_invitations%ROWTYPE;
  v_user_email text;
  v_user_id uuid;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_authenticated');
  END IF;

  SELECT email INTO v_user_email FROM auth.users WHERE id = v_user_id;

  SELECT * INTO v_invite FROM public.client_invitations
   WHERE token = _token FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_found');
  END IF;

  IF v_invite.status <> 'pending' THEN
    RETURN jsonb_build_object('ok', false, 'error', v_invite.status);
  END IF;

  IF v_invite.expires_at < now() THEN
    UPDATE public.client_invitations SET status = 'expired' WHERE id = v_invite.id;
    RETURN jsonb_build_object('ok', false, 'error', 'expired');
  END IF;

  IF lower(v_invite.invited_email) <> lower(v_user_email) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'email_mismatch');
  END IF;

  -- Create the active relationship (or reactivate an existing row).
  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status)
  VALUES (v_invite.therapist_user_id, v_user_id, 'active')
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET status = 'active';

  UPDATE public.client_invitations
     SET status = 'accepted',
         responded_at = now(),
         invited_user_id = v_user_id
   WHERE id = v_invite.id;

  -- Notify the therapist
  INSERT INTO public.notifications (user_id, type, title, message, link)
  VALUES (
    v_invite.therapist_user_id,
    'invite_accepted',
    'Invitation accepted',
    'A client has accepted your invitation and joined your caseload.',
    '/therapist'
  );

  -- Clear the "you have a new therapist invitation" notification for this client
  DELETE FROM public.notifications
   WHERE user_id = v_user_id
     AND type = 'therapist_invitation'
     AND link LIKE '%' || _token || '%';

  RETURN jsonb_build_object('ok', true, 'therapist_user_id', v_invite.therapist_user_id);
END $$;

GRANT EXECUTE ON FUNCTION public.accept_client_invitation(text) TO authenticated;

-- ─── decline_client_invitation ───────────────────────────────────────
CREATE OR REPLACE FUNCTION public.decline_client_invitation(_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invite public.client_invitations%ROWTYPE;
  v_user_email text;
  v_user_id uuid;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_authenticated');
  END IF;

  SELECT email INTO v_user_email FROM auth.users WHERE id = v_user_id;

  SELECT * INTO v_invite FROM public.client_invitations
   WHERE token = _token FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_found');
  END IF;

  IF v_invite.status <> 'pending' THEN
    RETURN jsonb_build_object('ok', false, 'error', v_invite.status);
  END IF;

  IF lower(v_invite.invited_email) <> lower(v_user_email) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'email_mismatch');
  END IF;

  UPDATE public.client_invitations
     SET status = 'declined',
         responded_at = now(),
         invited_user_id = v_user_id
   WHERE id = v_invite.id;

  INSERT INTO public.notifications (user_id, type, title, message, link)
  VALUES (
    v_invite.therapist_user_id,
    'invite_declined',
    'Invitation declined',
    'A client has declined your invitation.',
    '/therapist'
  );

  DELETE FROM public.notifications
   WHERE user_id = v_user_id
     AND type = 'therapist_invitation'
     AND link LIKE '%' || _token || '%';

  RETURN jsonb_build_object('ok', true);
END $$;

GRANT EXECUTE ON FUNCTION public.decline_client_invitation(text) TO authenticated;