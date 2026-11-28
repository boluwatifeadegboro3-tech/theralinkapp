CREATE OR REPLACE FUNCTION public.convert_external_to_internal(p_external_client_id uuid, p_user_id uuid)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_therapist_id uuid;
  v_external_email text;
  v_target_email text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Unauthorized'; END IF;

  SELECT ec.therapist_user_id, ec.email INTO v_therapist_id, v_external_email
  FROM external_clients ec WHERE ec.id = p_external_client_id;
  IF v_therapist_id IS NULL THEN RAISE EXCEPTION 'External client not found'; END IF;

  IF auth.uid() <> v_therapist_id AND auth.uid() <> p_user_id THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- The account being linked must belong to the person this record was made for.
  SELECT email INTO v_target_email FROM auth.users WHERE id = p_user_id;
  IF v_external_email IS NULL OR v_target_email IS NULL
     OR lower(btrim(v_external_email)) <> lower(btrim(v_target_email)) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF EXISTS (SELECT 1 FROM therapist_clients WHERE therapist_user_id = v_therapist_id
             AND client_user_id = p_user_id AND status = 'active') THEN
    DELETE FROM therapist_clients WHERE external_client_id = p_external_client_id;
    DELETE FROM external_clients WHERE id = p_external_client_id;
    RETURN;
  END IF;

  UPDATE therapist_clients SET client_user_id = p_user_id, external_client_id = NULL, connected_at = now()
  WHERE external_client_id = p_external_client_id AND therapist_user_id = v_therapist_id;
  DELETE FROM external_clients WHERE id = p_external_client_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.redeem_invite_code(_code text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_raw text; v_candidate text; v_hex text; v_count int; v_token text;
  v_therapist uuid; v_result jsonb; v_name text; v_msg text;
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
  ELSIF COALESCE(v_result->>'error', '') NOT IN ('not_found', '') THEN
    RETURN v_result;
  END IF;

  IF v_therapist IS NULL THEN
    v_hex := lower(regexp_replace(v_candidate, '[^a-fA-F0-9]', '', 'g'));
    SELECT t.token INTO v_token FROM public.therapist_invite_tokens t
    WHERE t.token = v_hex AND (t.used_by IS NULL OR t.used_by = auth.uid());

    -- Short codes must be long enough (12+ characters) that they cannot be guessed.
    IF v_token IS NULL AND length(v_hex) >= 12 THEN
      SELECT count(*), max(t.token) INTO v_count, v_token FROM public.therapist_invite_tokens t
      WHERE (t.used_by IS NULL OR t.used_by = auth.uid()) AND right(t.token, length(v_hex)) = v_hex;
      IF v_count <> 1 THEN v_token := NULL; END IF;
    END IF;

    IF v_token IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found'); END IF;
    BEGIN
      v_therapist := public.accept_invite_token(v_token);
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      RETURN jsonb_build_object('ok', false, 'error', 'redeem_failed', 'detail', v_msg);
    END;
  END IF;

  SELECT COALESCE(public_display_name, nickname, 'your therapist') INTO v_name FROM public.profiles WHERE id = v_therapist;
  RETURN jsonb_build_object('ok', true, 'therapist_user_id', v_therapist, 'therapist_name', v_name);
END;
$function$;

CREATE OR REPLACE FUNCTION public.guard_accountability_partner_update()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.user_a IS DISTINCT FROM OLD.user_a OR NEW.user_b IS DISTINCT FROM OLD.user_b
     OR NEW.initiated_by IS DISTINCT FROM OLD.initiated_by THEN
    RAISE EXCEPTION 'Partnership participants cannot be changed';
  END IF;
  IF NEW.status = 'active' AND OLD.status IS DISTINCT FROM 'active' THEN
    IF auth.uid() IS NULL OR auth.uid() = OLD.initiated_by THEN
      RAISE EXCEPTION 'Only the invited person can accept this partnership';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_guard_accountability_partner_update ON public.accountability_partners;
CREATE TRIGGER trg_guard_accountability_partner_update
BEFORE UPDATE ON public.accountability_partners
FOR EACH ROW EXECUTE FUNCTION public.guard_accountability_partner_update();