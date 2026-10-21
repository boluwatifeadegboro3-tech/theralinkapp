-- Therapist-configurable "do not disturb" messaging hours, visible to the client.
--
-- Stored as a single daily window (not per-weekday) on profiles, matching what
-- was asked for: "a clear way for therapists to adjust from what time to what
-- time when clients can't message them." Shape:
--   { "enabled": boolean, "start_time": "HH:MM", "end_time": "HH:MM", "timezone": text }
-- start_time/end_time are wall-clock times in the given IANA timezone; an
-- overnight window (e.g. 21:00 -> 08:00) is supported.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS messaging_quiet_hours jsonb;

-- Pure helper: is "now" currently inside the given quiet-hours window?
-- Used identically by the RLS policy (the real enforcement boundary) and by
-- client_messaging_status() (the UI-facing explanation), so the two can never
-- disagree about whether sending is currently allowed.
CREATE OR REPLACE FUNCTION public.is_within_quiet_hours(p_quiet_hours jsonb)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SET search_path TO 'public'
AS $$
DECLARE
  v_start time;
  v_end time;
  v_tz text;
  v_now_time time;
BEGIN
  IF p_quiet_hours IS NULL OR COALESCE((p_quiet_hours->>'enabled')::boolean, false) = false THEN
    RETURN false;
  END IF;

  BEGIN
    v_start := (p_quiet_hours->>'start_time')::time;
    v_end := (p_quiet_hours->>'end_time')::time;
  EXCEPTION WHEN OTHERS THEN
    RETURN false;
  END;
  IF v_start IS NULL OR v_end IS NULL OR v_start = v_end THEN
    RETURN false;
  END IF;

  v_tz := COALESCE(NULLIF(p_quiet_hours->>'timezone', ''), 'UTC');
  BEGIN
    v_now_time := (now() AT TIME ZONE v_tz)::time;
  EXCEPTION WHEN OTHERS THEN
    -- Unknown/invalid timezone name — fail open rather than block messaging
    -- on a config error.
    RETURN false;
  END;

  IF v_start < v_end THEN
    RETURN v_now_time >= v_start AND v_now_time < v_end;
  ELSE
    -- Overnight wrap, e.g. 21:00 -> 08:00.
    RETURN v_now_time >= v_start OR v_now_time < v_end;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.is_within_quiet_hours(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_within_quiet_hours(jsonb) TO authenticated;

-- Extend the current client-send INSERT policy (as of 20260912120500) with
-- the quiet-hours check. Re-adds a join to profiles, which that migration's
-- policy had stopped needing once the old allow_client_messaging gate was
-- dropped.
DROP POLICY IF EXISTS "Clients can send messages to their therapist" ON public.therapist_client_messages;
CREATE POLICY "Clients can send messages to their therapist"
ON public.therapist_client_messages
FOR INSERT
TO authenticated
WITH CHECK (
  sender_id = auth.uid()
  AND EXISTS (
    SELECT 1
    FROM public.therapist_clients tc
    JOIN public.profiles p ON p.id = tc.therapist_user_id
    WHERE tc.id = therapist_client_messages.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
      AND tc.messaging_disabled = false
      AND tc.is_locked_by_billing = false
      AND NOT public.is_within_quiet_hours(p.messaging_quiet_hours)
  )
);

-- client_messaging_status() had drifted out of sync with the policy above —
-- it still checked the long-removed profiles.allow_client_messaging gate,
-- and never checked is_locked_by_billing at all (added by 20260912120500),
-- so this status RPC could report "allowed" for a request the INSERT policy
-- would actually reject, or "blocked" for one it would actually accept.
-- Rebuilt to match the current policy exactly, plus the new quiet-hours
-- check (returned whenever quiet hours are enabled, not only while they're
-- actively blocking, so the client can show the schedule in advance).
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

  SELECT tc.status, tc.messaging_disabled, tc.is_locked_by_billing, p.messaging_quiet_hours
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
