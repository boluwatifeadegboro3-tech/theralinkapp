CREATE OR REPLACE FUNCTION public.dismiss_demo_client(p_therapist_id uuid)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _ids uuid[];
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_therapist_id THEN
    RAISE EXCEPTION 'not authorised';
  END IF;
  SELECT COALESCE(array_agg(id), ARRAY[]::uuid[]) INTO _ids
    FROM public.external_clients WHERE is_demo = true AND therapist_user_id = p_therapist_id;
  -- Practice work written for the example goes with it.
  DELETE FROM public.therapist_assignments WHERE therapist_id = p_therapist_id AND client_id = ANY(_ids);
  DELETE FROM public.therapist_session_notes WHERE therapist_id = p_therapist_id AND client_id = ANY(_ids);
  DELETE FROM public.therapist_quick_notes WHERE therapist_id = p_therapist_id AND client_id = ANY(_ids);
  DELETE FROM public.therapist_plan_goals WHERE therapist_user_id = p_therapist_id AND client_user_id = ANY(_ids);
  DELETE FROM public.therapist_treatment_plans WHERE therapist_user_id = p_therapist_id AND client_user_id = ANY(_ids);
  DELETE FROM public.therapist_coping_plans WHERE therapist_user_id = p_therapist_id AND client_user_id = ANY(_ids);
  -- Messages, sessions and topics for the relationship are removed with it.
  DELETE FROM public.therapist_clients WHERE is_demo = true AND therapist_user_id = p_therapist_id;
  DELETE FROM public.external_clients WHERE is_demo = true AND therapist_user_id = p_therapist_id;
END;
$function$;