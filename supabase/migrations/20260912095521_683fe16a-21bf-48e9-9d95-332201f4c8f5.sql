CREATE OR REPLACE FUNCTION public.therapist_update_client_insight(
  p_insight_id uuid,
  p_acted_on boolean DEFAULT NULL,
  p_dismissed boolean DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_client uuid;
BEGIN
  SELECT user_id INTO v_client FROM public.ai_insights WHERE id = p_insight_id;
  IF v_client IS NULL THEN
    RAISE EXCEPTION 'Insight not found';
  END IF;

  IF v_client <> auth.uid() AND NOT EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = auth.uid()
      AND tc.client_user_id = v_client
      AND tc.status = 'active'
  ) THEN
    RAISE EXCEPTION 'Not authorised';
  END IF;

  UPDATE public.ai_insights
  SET acted_on = COALESCE(p_acted_on, acted_on),
      dismissed = COALESCE(p_dismissed, dismissed)
  WHERE id = p_insight_id;
END;
$$;

REVOKE ALL ON FUNCTION public.therapist_update_client_insight(uuid, boolean, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.therapist_update_client_insight(uuid, boolean, boolean) TO authenticated;