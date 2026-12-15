-- Wellbeing ratings a client has shared with their therapist, so the console
-- can show the canonical Wellbeing score (all five ratings, the same formula
-- as the app and emails) instead of mood alone. Same access rules as
-- get_client_checkins_for_therapist: only the signed-in therapist, only an
-- active connection, only check-ins the client shares.
CREATE OR REPLACE FUNCTION public.get_client_wellbeing_for_therapist(p_therapist_id uuid, p_client_id uuid, p_days integer DEFAULT 30)
 RETURNS TABLE(wellbeing_inputs jsonb, created_at timestamp with time zone)
 LANGUAGE plpgsql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
    IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
        RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM therapist_clients
        WHERE therapist_user_id = p_therapist_id
        AND client_user_id = p_client_id
        AND status = 'active'
    ) THEN
        RAISE EXCEPTION 'Unauthorized: No active therapist-client relationship';
    END IF;

    RETURN QUERY
    SELECT ci.wellbeing_inputs::jsonb, ci.created_at
    FROM check_ins ci
    WHERE ci.user_id = p_client_id
      AND ci.is_shared_with_therapist = true
      AND ci.wellbeing_inputs IS NOT NULL
      AND ci.created_at >= now() - make_interval(days => LEAST(GREATEST(p_days, 1), 120))
    ORDER BY ci.created_at DESC
    LIMIT 200;
END;
$function$;

REVOKE ALL ON FUNCTION public.get_client_wellbeing_for_therapist(uuid, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_client_wellbeing_for_therapist(uuid, uuid, integer) TO authenticated;
