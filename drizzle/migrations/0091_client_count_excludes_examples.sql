CREATE OR REPLACE FUNCTION public.get_therapist_client_count(p_therapist_id uuid)
 RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  -- A signed-in person may only count their own list; the server-side plan check may count any.
  IF COALESCE(auth.role(), '') <> 'service_role' AND (auth.uid() IS NULL OR auth.uid() <> p_therapist_id) THEN
    RAISE EXCEPTION 'Unauthorized' USING ERRCODE = '42501';
  END IF;
  RETURN (
    SELECT COUNT(*)::INTEGER FROM therapist_clients
    WHERE therapist_user_id = p_therapist_id AND status IN ('active', 'pending') AND is_demo IS NOT TRUE
  );
END;
$function$;