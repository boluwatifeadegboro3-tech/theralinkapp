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

CREATE OR REPLACE FUNCTION public.redeem_invite_code(_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_raw text;
  v_candidate text;
  v_hex text;
  v_count int;
  v_token text;
  v_therapist uuid;
  v_result jsonb;
  v_name text;
  v_msg text;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'unauthenticated');
  END IF;

  v_raw := btrim(COALESCE(_code, ''));
  IF v_raw = '' THEN RETURN jsonb_build_object('ok', false, 'error', 'empty'); END IF;

  v_candidate := COALESCE(
    (regexp_match(v_raw, '(?:invite|join)/([A-Za-z0-9_-]{6,})'))[1],
    v_raw
  );
  v_candidate := btrim(regexp_replace(v_candidate, '[?#].*$', ''));

  BEGIN
    v_result := public.accept_client_invitation(v_candidate);
  EXCEPTION WHEN OTHERS THEN
    v_result := jsonb_build_object('ok', false, 'error', 'not_found');
  END;

  IF COALESCE((v_result->>'ok')::boolean, false) THEN
    v_therapist := (v_result->>'therapist_user_id')::uuid;
  ELSIF COALESCE(v_result->>'error', '') NOT IN ('not_found', '') THEN
    RETURN v_result;
  END IF;

  IF v_therapist IS NULL THEN
    v_hex := lower(regexp_replace(v_candidate, '[^a-fA-F0-9]', '', 'g'));

    SELECT t.token INTO v_token
    FROM public.therapist_invite_tokens t
    WHERE t.token = v_hex AND (t.used_by IS NULL OR t.used_by = auth.uid());

    IF v_token IS NULL AND length(v_hex) >= 6 THEN
      SELECT count(*), max(t.token) INTO v_count, v_token
      FROM public.therapist_invite_tokens t
      WHERE (t.used_by IS NULL OR t.used_by = auth.uid())
        AND right(t.token, length(v_hex)) = v_hex;
      IF v_count <> 1 THEN v_token := NULL; END IF;
    END IF;

    IF v_token IS NULL THEN
      RETURN jsonb_build_object('ok', false, 'error', 'not_found');
    END IF;

    BEGIN
      v_therapist := public.accept_invite_token(v_token);
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      RETURN jsonb_build_object('ok', false, 'error', 'redeem_failed', 'detail', v_msg);
    END;
  END IF;

  SELECT COALESCE(public_display_name, nickname, 'your therapist') INTO v_name
  FROM public.profiles WHERE id = v_therapist;

  RETURN jsonb_build_object('ok', true, 'therapist_user_id', v_therapist, 'therapist_name', v_name);
END;
$$;