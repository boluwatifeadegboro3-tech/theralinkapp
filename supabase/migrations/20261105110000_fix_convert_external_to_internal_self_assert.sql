-- SECURITY FIX (RLS/permissions re-audit, #202): convert_external_to_internal
-- (p_external_client_id, p_user_id -- 20260414175403) authorizes itself with
--   IF auth.uid() != v_therapist_id AND auth.uid() != p_user_id THEN RAISE 'Unauthorized';
-- i.e. it treats "auth.uid() = p_user_id" as proof the caller is the person
-- that specific external/placeholder client record was meant for. But
-- p_user_id is a plain caller-supplied argument -- any authenticated user
-- can simply pass their own auth.uid() as p_user_id, pair it with ANY
-- external_client_id (any therapist's placeholder/demo client row, not
-- necessarily one that was ever meant for them), and the check passes
-- trivially. The function then reassigns that external_clients row's
-- therapist_clients connection to the caller's own account with
-- status/connected_at left as whatever the row already had -- creating an
-- unconsented client connection to an arbitrary therapist and deleting that
-- therapist's real external_clients record in the process.
--
-- This is the same class of caller-supplied-identity bug this audit fixed
-- above on get_client_checkins_for_therapist et al., just on the "which
-- client am I" side instead of "which therapist am I" side.
--
-- Checked: no frontend file or edge function currently calls this RPC
-- (confirmed via grep across src/** and supabase/functions/**), so this is
-- a live-but-presently-unused gap, not one already being hit by real
-- traffic through the app's own UI -- but it stayed in the "known-used,
-- don't lock down" allow-list in 20260829152614, so its EXECUTE grant was
-- never revoked, and SECURITY DEFINER means it bypasses RLS entirely for
-- whoever does call it.
--
-- Fix: for the client-initiated path, require the caller's own auth email
-- to actually match this specific external_client's recorded email --
-- mirroring the email_mismatch check accept_client_invitation() already
-- uses for the structurally identical "is this invite actually for me"
-- question. The therapist-initiated path (auth.uid() = v_therapist_id) is
-- unchanged.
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
