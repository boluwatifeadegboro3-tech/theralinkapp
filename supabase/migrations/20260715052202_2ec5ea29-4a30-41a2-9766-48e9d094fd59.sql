
-- Attach a pending invite (from client_invitations OR legacy therapist_invite_tokens)
-- to the currently authenticated user. Idempotent: safe to call multiple times.
-- Returns { status: 'accepted' | 'already' | 'invalid' | 'expired' | 'unauthenticated' | 'email_mismatch', therapist_user_id: uuid }.
CREATE OR REPLACE FUNCTION public.attach_pending_invite_after_signup(_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_user_email text;
  v_invite record;
  v_legacy record;
  v_token_uuid uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('status','unauthenticated');
  END IF;

  SELECT email INTO v_user_email FROM auth.users WHERE id = v_user_id;

  -- Try new client_invitations first
  BEGIN
    v_token_uuid := _token::uuid;
  EXCEPTION WHEN others THEN
    v_token_uuid := NULL;
  END;

  IF v_token_uuid IS NOT NULL THEN
    SELECT * INTO v_invite
    FROM public.client_invitations
    WHERE token = v_token_uuid
    LIMIT 1;

    IF FOUND THEN
      IF v_invite.status = 'accepted' THEN
        -- Ensure relationship exists
        INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
        VALUES (v_invite.therapist_user_id, v_user_id, 'active', now())
        ON CONFLICT (therapist_user_id, client_user_id) DO NOTHING;
        RETURN jsonb_build_object('status','already','therapist_user_id',v_invite.therapist_user_id);
      END IF;

      IF v_invite.status IN ('declined','cancelled') THEN
        RETURN jsonb_build_object('status','invalid');
      END IF;

      IF v_invite.expires_at IS NOT NULL AND v_invite.expires_at < now() THEN
        RETURN jsonb_build_object('status','expired');
      END IF;

      -- Email match (case-insensitive). Allow when invited_email is null/empty.
      IF v_invite.invited_email IS NOT NULL
         AND length(trim(v_invite.invited_email)) > 0
         AND lower(v_invite.invited_email) <> lower(coalesce(v_user_email,'')) THEN
        RETURN jsonb_build_object('status','email_mismatch');
      END IF;

      -- Accept
      UPDATE public.client_invitations
      SET status = 'accepted',
          responded_at = now()
      WHERE id = v_invite.id;

      INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
      VALUES (v_invite.therapist_user_id, v_user_id, 'active', now())
      ON CONFLICT (therapist_user_id, client_user_id) DO NOTHING;

      RETURN jsonb_build_object('status','accepted','therapist_user_id',v_invite.therapist_user_id);
    END IF;
  END IF;

  -- Fallback: legacy therapist_invite_tokens (personal reusable link).
  SELECT * INTO v_legacy
  FROM public.therapist_invite_tokens
  WHERE token::text = _token
  LIMIT 1;

  IF FOUND THEN
    IF v_legacy.expires_at IS NOT NULL AND v_legacy.expires_at < now() THEN
      RETURN jsonb_build_object('status','expired');
    END IF;

    -- Already accepted by this user
    IF v_legacy.used_by = v_user_id THEN
      INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
      VALUES (v_legacy.therapist_user_id, v_user_id, 'active', now())
      ON CONFLICT (therapist_user_id, client_user_id) DO NOTHING;
      RETURN jsonb_build_object('status','already','therapist_user_id',v_legacy.therapist_user_id);
    END IF;

    -- Legacy tokens can be single-use — if used by someone else, invalid
    IF v_legacy.used_by IS NOT NULL AND v_legacy.used_by <> v_user_id THEN
      RETURN jsonb_build_object('status','invalid');
    END IF;

    -- Use accept_invite_token which already handles the connection
    PERFORM public.accept_invite_token(v_legacy.token);

    INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
    VALUES (v_legacy.therapist_user_id, v_user_id, 'active', now())
    ON CONFLICT (therapist_user_id, client_user_id) DO NOTHING;

    RETURN jsonb_build_object('status','accepted','therapist_user_id',v_legacy.therapist_user_id);
  END IF;

  RETURN jsonb_build_object('status','invalid');
END;
$$;

GRANT EXECUTE ON FUNCTION public.attach_pending_invite_after_signup(text) TO authenticated;
