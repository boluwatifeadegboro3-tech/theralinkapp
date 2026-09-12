-- Therapists could already SELECT a connected client's ai_insights rows
-- (therapist_can_view_client SELECT policy) but there was no UPDATE policy,
-- so "Dismiss" and "Apply as note" (which also flips acted_on) silently
-- affected 0 rows — the insight just reappeared next load with no error
-- shown. Rather than grant a blanket UPDATE (which would let a therapist
-- rewrite any field, including insight_data), expose a narrow RPC that only
-- toggles the two flags a therapist legitimately needs to set, gated by the
-- same active-connection check used everywhere else.
CREATE OR REPLACE FUNCTION public.therapist_update_client_insight(
  p_insight_id uuid,
  p_dismissed boolean DEFAULT NULL,
  p_acted_on boolean DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_client_id uuid;
BEGIN
  SELECT user_id INTO v_client_id FROM public.ai_insights WHERE id = p_insight_id;

  IF v_client_id IS NULL OR NOT public.therapist_can_view_client(auth.uid(), v_client_id) THEN
    RAISE EXCEPTION 'Unauthorized: No active therapist-client relationship';
  END IF;

  UPDATE public.ai_insights
  SET
    dismissed = COALESCE(p_dismissed, dismissed),
    acted_on = COALESCE(p_acted_on, acted_on)
  WHERE id = p_insight_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.therapist_update_client_insight(uuid, boolean, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.therapist_update_client_insight(uuid, boolean, boolean) TO authenticated;
