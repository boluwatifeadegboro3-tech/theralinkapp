-- Messaging and boundaries settings that saved but did nothing.
-- 1. The main "Allow messages between sessions" switch now counts. Everyone
--    is switched on first, because that is how messaging works for them
--    today, so nobody's messaging changes until they turn it off.
-- 2. Clients read their therapist's boundaries through a safe function
--    instead of the therapist's profile row.
-- 3. Quiet Mode showed "Pause all notifications" as on for everyone (the old
--    column default) although nothing honoured it. It is reset to off, the
--    way notifications really behave today, and "only before sessions" is
--    retired.

UPDATE public.profiles SET allow_client_messaging = true
WHERE allow_client_messaging IS DISTINCT FROM true;
ALTER TABLE public.profiles ALTER COLUMN allow_client_messaging SET DEFAULT true;

UPDATE public.profiles
SET therapist_quiet_mode = (therapist_quiet_mode - 'session_prep_only')
  || '{"suppress_all_notifications": false}'::jsonb
WHERE therapist_quiet_mode IS NOT NULL;
ALTER TABLE public.profiles ALTER COLUMN therapist_quiet_mode SET DEFAULT
  '{"suppress_all_notifications": false, "risk_flag_override": true, "availability_windows": []}'::jsonb;

CREATE OR REPLACE FUNCTION public.client_can_message(p_therapist_client_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1
    FROM public.therapist_clients tc
    LEFT JOIN public.profiles p ON p.id = tc.therapist_user_id
    WHERE tc.id = p_therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
      AND tc.messaging_disabled = false
      AND tc.is_locked_by_billing = false
      AND COALESCE(p.allow_client_messaging, true)
      AND NOT public.is_within_quiet_hours(p.messaging_quiet_hours)
  );
$$;
REVOKE ALL ON FUNCTION public.client_can_message(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.client_can_message(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.client_messaging_status(p_therapist_client_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_status record;
  v_quiet_hours jsonb;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'unauthenticated');
  END IF;

  SELECT tc.status, tc.messaging_disabled, tc.is_locked_by_billing,
         p.messaging_quiet_hours, COALESCE(p.allow_client_messaging, true) AS allow_all
  INTO v_status
  FROM public.therapist_clients tc
  JOIN public.profiles p ON p.id = tc.therapist_user_id
  WHERE tc.id = p_therapist_client_id
    AND tc.client_user_id = auth.uid();

  IF NOT FOUND THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'not_connected');
  END IF;

  v_quiet_hours := CASE
    WHEN COALESCE((v_status.messaging_quiet_hours->>'enabled')::boolean, false) THEN v_status.messaging_quiet_hours
    ELSE NULL
  END;

  IF v_status.status <> 'active' THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'inactive', 'quiet_hours', v_quiet_hours);
  END IF;
  IF NOT v_status.allow_all THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'therapist_disabled_global', 'quiet_hours', v_quiet_hours);
  END IF;
  IF v_status.messaging_disabled THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'therapist_disabled_for_client', 'quiet_hours', v_quiet_hours);
  END IF;
  IF v_status.is_locked_by_billing THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'billing_locked', 'quiet_hours', v_quiet_hours);
  END IF;
  IF public.is_within_quiet_hours(v_status.messaging_quiet_hours) THEN
    RETURN jsonb_build_object('allowed', false, 'reason', 'quiet_hours', 'quiet_hours', v_quiet_hours);
  END IF;

  RETURN jsonb_build_object('allowed', true, 'reason', 'ok', 'quiet_hours', v_quiet_hours);
END;
$$;
REVOKE ALL ON FUNCTION public.client_messaging_status(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.client_messaging_status(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_connected_therapist_boundaries(p_therapist_user_id uuid)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT jsonb_build_object(
    'between_session_model', p.between_session_model,
    'review_cadence', p.review_cadence,
    'boundaries_public_note', p.boundaries_public_note,
    'boundaries_configured_at', p.boundaries_configured_at,
    'messaging_quiet_hours', p.messaging_quiet_hours,
    'allow_client_messaging', COALESCE(p.allow_client_messaging, true))
  FROM public.profiles p
  WHERE p.id = p_therapist_user_id
    AND EXISTS (SELECT 1 FROM public.therapist_clients tc
      WHERE tc.therapist_user_id = p_therapist_user_id
        AND tc.client_user_id = auth.uid()
        AND tc.status IN ('pending', 'active'));
$$;
REVOKE ALL ON FUNCTION public.get_connected_therapist_boundaries(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_connected_therapist_boundaries(uuid) TO authenticated;
