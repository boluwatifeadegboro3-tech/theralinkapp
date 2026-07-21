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
      -- Require verified inviter for ANY connection creation path.
      IF NOT public.is_verified_therapist(v_invite.therapist_user_id) THEN
        RETURN jsonb_build_object('status','inviter_not_verified_therapist');
      END IF;

      IF v_invite.status = 'accepted' THEN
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

      IF v_invite.invited_email IS NOT NULL
         AND length(trim(v_invite.invited_email)) > 0
         AND lower(v_invite.invited_email) <> lower(coalesce(v_user_email,'')) THEN
        RETURN jsonb_build_object('status','email_mismatch');
      END IF;

      UPDATE public.client_invitations
      SET status = 'accepted',
          responded_at = now(),
          invited_user_id = v_user_id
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
    -- Require verified inviter for legacy tokens too.
    IF NOT public.is_verified_therapist(v_legacy.therapist_user_id) THEN
      RETURN jsonb_build_object('status','inviter_not_verified_therapist');
    END IF;

    IF v_legacy.expires_at IS NOT NULL AND v_legacy.expires_at < now() THEN
      RETURN jsonb_build_object('status','expired');
    END IF;

    IF v_legacy.used_by = v_user_id THEN
      INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
      VALUES (v_legacy.therapist_user_id, v_user_id, 'active', now())
      ON CONFLICT (therapist_user_id, client_user_id) DO NOTHING;
      RETURN jsonb_build_object('status','already','therapist_user_id',v_legacy.therapist_user_id);
    END IF;

    IF v_legacy.used_by IS NOT NULL AND v_legacy.used_by <> v_user_id THEN
      RETURN jsonb_build_object('status','invalid');
    END IF;

    PERFORM public.accept_invite_token(v_legacy.token);

    INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
    VALUES (v_legacy.therapist_user_id, v_user_id, 'active', now())
    ON CONFLICT (therapist_user_id, client_user_id) DO NOTHING;

    RETURN jsonb_build_object('status','accepted','therapist_user_id',v_legacy.therapist_user_id);
  END IF;

  RETURN jsonb_build_object('status','invalid');
END;
$$;