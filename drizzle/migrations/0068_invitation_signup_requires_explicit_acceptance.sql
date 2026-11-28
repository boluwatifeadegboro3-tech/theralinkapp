CREATE OR REPLACE FUNCTION public.attach_pending_invite_after_signup(_token text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_email text;
  v_inv public.client_invitations%ROWTYPE;
  v_legacy public.therapist_invite_tokens%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RETURN jsonb_build_object('status','unauthenticated'); END IF;
  SELECT email INTO v_email FROM auth.users WHERE id=v_uid AND email_confirmed_at IS NOT NULL;
  IF v_email IS NULL THEN RETURN jsonb_build_object('status','unauthenticated'); END IF;
  SELECT * INTO v_inv FROM public.client_invitations WHERE token::text=_token FOR UPDATE;
  IF FOUND THEN
    IF v_inv.therapist_user_id=v_uid OR lower(v_inv.invited_email) IS DISTINCT FROM lower(v_email) THEN
      RETURN jsonb_build_object('status','email_mismatch');
    END IF;
    IF v_inv.status='accepted' THEN
      IF v_inv.invited_user_id IS DISTINCT FROM v_uid THEN RETURN jsonb_build_object('status','invalid'); END IF;
      RETURN jsonb_build_object('status','already','therapist_user_id',v_inv.therapist_user_id);
    END IF;
    IF v_inv.status<>'pending' THEN RETURN jsonb_build_object('status','invalid'); END IF;
    IF v_inv.expires_at<now() THEN RETURN jsonb_build_object('status','expired'); END IF;
    IF NOT public.is_verified_therapist(v_inv.therapist_user_id) THEN RETURN jsonb_build_object('status','invalid'); END IF;
    UPDATE public.client_invitations SET invited_user_id=v_uid WHERE id=v_inv.id;
    RETURN jsonb_build_object('status','pending','therapist_user_id',v_inv.therapist_user_id);
  END IF;
  SELECT * INTO v_legacy FROM public.therapist_invite_tokens WHERE token::text=_token;
  IF NOT FOUND OR v_legacy.therapist_user_id=v_uid THEN RETURN jsonb_build_object('status','invalid'); END IF;
  IF v_legacy.expires_at<now() THEN RETURN jsonb_build_object('status','expired'); END IF;
  IF v_legacy.used_by IS NOT NULL THEN
    IF v_legacy.used_by=v_uid THEN RETURN jsonb_build_object('status','already','therapist_user_id',v_legacy.therapist_user_id); END IF;
    RETURN jsonb_build_object('status','invalid');
  END IF;
  IF NOT public.is_verified_therapist(v_legacy.therapist_user_id) THEN RETURN jsonb_build_object('status','invalid'); END IF;
  RETURN jsonb_build_object('status','pending','therapist_user_id',v_legacy.therapist_user_id);
END;
$$;
REVOKE EXECUTE ON FUNCTION public.attach_pending_invite_after_signup(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.attach_pending_invite_after_signup(text) TO authenticated, service_role;
COMMENT ON FUNCTION public.attach_pending_invite_after_signup(text) IS 'Validate and associate recipient only. Signup is never consent to connect; acceptance is explicit.';