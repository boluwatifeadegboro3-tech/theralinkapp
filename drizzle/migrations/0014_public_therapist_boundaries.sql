CREATE OR REPLACE FUNCTION public.get_therapist_public_boundaries(p_therapist_id uuid)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT jsonb_build_object(
    'between_session_model', p.between_session_model,
    'review_cadence', p.review_cadence,
    'public_note', p.boundaries_public_note,
    'quiet_hours', CASE WHEN COALESCE((p.messaging_quiet_hours->>'enabled')::boolean, false)
      THEN jsonb_build_object('start_time', p.messaging_quiet_hours->>'start_time', 'end_time', p.messaging_quiet_hours->>'end_time', 'timezone', p.messaging_quiet_hours->>'timezone')
      ELSE NULL END
  )
  FROM public.profiles p
  WHERE p.id = p_therapist_id
    AND public.has_role(p.id, 'therapist');
$$;

REVOKE ALL ON FUNCTION public.get_therapist_public_boundaries(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_therapist_public_boundaries(uuid) TO anon, authenticated;