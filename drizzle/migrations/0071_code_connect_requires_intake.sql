CREATE OR REPLACE FUNCTION public.redeem_invite_code(_code text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_raw text; v_candidate text; v_hex text; v_count int; v_token text;
  v_therapist uuid; v_result jsonb; v_name text;
BEGIN
  IF auth.uid() IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'unauthenticated'); END IF;
  v_raw := btrim(COALESCE(_code, ''));
  IF v_raw = '' THEN RETURN jsonb_build_object('ok', false, 'error', 'empty'); END IF;
  v_candidate := COALESCE((regexp_match(v_raw, '(?:invite|join)/([A-Za-z0-9_-]{6,})'))[1], v_raw);
  v_candidate := btrim(regexp_replace(v_candidate, '[?#].*$', ''));

  BEGIN
    v_result := public.accept_client_invitation(v_candidate);
  EXCEPTION WHEN OTHERS THEN
    v_result := jsonb_build_object('ok', false, 'error', 'not_found');
  END;

  IF COALESCE((v_result->>'ok')::boolean, false) THEN
    v_therapist := (v_result->>'therapist_user_id')::uuid;
    SELECT COALESCE(public_display_name, nickname, 'your therapist') INTO v_name FROM public.profiles WHERE id = v_therapist;
    RETURN jsonb_build_object('ok', true, 'therapist_user_id', v_therapist, 'therapist_name', v_name);
  ELSIF COALESCE(v_result->>'error', '') NOT IN ('not_found', '') THEN
    RETURN v_result;
  END IF;

  v_hex := lower(regexp_replace(v_candidate, '[^a-fA-F0-9]', '', 'g'));
  SELECT t.token INTO v_token FROM public.therapist_invite_tokens t
  WHERE t.token = v_hex AND (t.used_by IS NULL OR t.used_by = auth.uid());
  IF v_token IS NULL AND length(v_hex) >= 12 THEN
    SELECT count(*), max(t.token) INTO v_count, v_token FROM public.therapist_invite_tokens t
    WHERE (t.used_by IS NULL OR t.used_by = auth.uid()) AND right(t.token, length(v_hex)) = v_hex;
    IF v_count <> 1 THEN v_token := NULL; END IF;
  END IF;
  IF v_token IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found'); END IF;

  SELECT t.therapist_user_id INTO v_therapist FROM public.therapist_invite_tokens t WHERE t.token = v_token;
  IF v_therapist = auth.uid() THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found'); END IF;
  SELECT COALESCE(public_display_name, nickname, 'your therapist') INTO v_name FROM public.profiles WHERE id = v_therapist;
  -- Shared codes never connect directly: the person sends an intake-backed request first.
  RETURN jsonb_build_object('ok', false, 'error', 'needs_intake', 'therapist_user_id', v_therapist, 'therapist_name', v_name);
END;
$$;