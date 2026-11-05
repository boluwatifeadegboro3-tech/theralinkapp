-- SECURITY FIX (RLS/permissions re-audit, #202): see repo migration 20261105110000.
CREATE OR REPLACE FUNCTION public.convert_external_to_internal(p_external_client_id uuid, p_user_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_therapist_id uuid;
  v_external_email text;
  v_caller_email text;
BEGIN
  SELECT ec.therapist_user_id, ec.email INTO v_therapist_id, v_external_email
  FROM external_clients ec
  WHERE ec.id = p_external_client_id;

  IF v_therapist_id IS NULL THEN
    RAISE EXCEPTION 'External client not found';
  END IF;

  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF auth.uid() = v_therapist_id THEN
    -- Therapist-initiated: no further check needed, they own the record.
    NULL;
  ELSIF auth.uid() = p_user_id THEN
    -- Client-initiated: the caller must actually be the person this
    -- specific external_client row was recorded for, not just assert it.
    SELECT email INTO v_caller_email FROM auth.users WHERE id = auth.uid();
    IF v_external_email IS NULL OR v_caller_email IS NULL
       OR lower(v_external_email) <> lower(v_caller_email) THEN
      RAISE EXCEPTION 'Unauthorized';
    END IF;
  ELSE
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF EXISTS (
    SELECT 1 FROM therapist_clients
    WHERE therapist_user_id = v_therapist_id
    AND client_user_id = p_user_id
    AND status = 'active'
  ) THEN
    DELETE FROM therapist_clients WHERE external_client_id = p_external_client_id;
    DELETE FROM external_clients WHERE id = p_external_client_id;
    RETURN;
  END IF;

  UPDATE therapist_clients
  SET client_user_id = p_user_id,
      external_client_id = NULL,
      connected_at = now()
  WHERE external_client_id = p_external_client_id
  AND therapist_user_id = v_therapist_id;

  DELETE FROM external_clients WHERE id = p_external_client_id;
END;
$function$;
