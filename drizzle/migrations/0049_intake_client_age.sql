ALTER TABLE public.client_intake_forms ADD COLUMN IF NOT EXISTS client_age smallint CHECK (client_age IS NULL OR (client_age BETWEEN 0 AND 120));

DROP FUNCTION IF EXISTS public.submit_client_request_with_intake(uuid,text,text,text,text,text,text,boolean);
CREATE FUNCTION public.submit_client_request_with_intake(_therapist_user_id uuid, _message text, _presenting_concerns text, _relevant_history text, _current_medications text, _safety_considerations text, _goals_for_therapy text, _consent_to_treat boolean, _client_age integer DEFAULT NULL)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _request_id uuid;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'unauthenticated'; END IF;
  IF _therapist_user_id IS NULL THEN RAISE EXCEPTION 'therapist_required'; END IF;
  IF _consent_to_treat IS NOT TRUE THEN RAISE EXCEPTION 'consent_required'; END IF;
  IF length(trim(coalesce(_presenting_concerns, ''))) = 0 THEN RAISE EXCEPTION 'intake_required'; END IF;
  IF _client_age IS NOT NULL AND (_client_age < 0 OR _client_age > 120) THEN RAISE EXCEPTION 'invalid_age'; END IF;
  IF EXISTS (SELECT 1 FROM public.therapist_clients tc WHERE tc.client_user_id = _uid AND tc.therapist_user_id = _therapist_user_id AND tc.status = 'active') THEN RAISE EXCEPTION 'already_connected'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles pr WHERE pr.id = _therapist_user_id AND pr.discoverable = true AND pr.discoverable_status = 'approved') THEN RAISE EXCEPTION 'therapist_not_available'; END IF;
  IF EXISTS (SELECT 1 FROM public.client_requests cr WHERE cr.client_user_id = _uid AND cr.therapist_user_id = _therapist_user_id AND cr.status = 'pending') THEN RAISE EXCEPTION 'already_pending'; END IF;
  INSERT INTO public.client_requests (client_user_id, therapist_user_id, message, status)
  VALUES (_uid, _therapist_user_id, NULLIF(trim(_message), ''), 'pending') RETURNING id INTO _request_id;
  INSERT INTO public.client_intake_forms (client_request_id, client_user_id, therapist_user_id, presenting_concerns, relevant_history, current_medications, safety_considerations, goals_for_therapy, consent_to_treat, client_age)
  VALUES (_request_id, _uid, _therapist_user_id, NULLIF(trim(_presenting_concerns), ''), NULLIF(trim(_relevant_history), ''), NULLIF(trim(_current_medications), ''), NULLIF(trim(_safety_considerations), ''), NULLIF(trim(_goals_for_therapy), ''), true, _client_age);
  RETURN _request_id;
END; $$;
REVOKE EXECUTE ON FUNCTION public.submit_client_request_with_intake(uuid,text,text,text,text,text,text,boolean,integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.submit_client_request_with_intake(uuid,text,text,text,text,text,text,boolean,integer) TO authenticated, service_role;

DROP FUNCTION IF EXISTS public.get_client_request_preview(uuid);
CREATE FUNCTION public.get_client_request_preview(_request_id uuid)
RETURNS TABLE(request_id uuid, status text, created_at timestamptz, expires_at timestamptz, message text, display_name text, pronouns text, support_goals text[], custom_goals text[], onboarding_goals text[], session_format text, typical_availability text, support_preference text, age_range text, country text, intake_presenting_concerns text, intake_relevant_history text, intake_current_medications text, intake_safety_considerations text, intake_goals_for_therapy text, intake_submitted_at timestamptz, intake_client_age smallint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT cr.id, cr.status, cr.created_at, cr.expires_at, cr.message,
    COALESCE(p.public_display_name, p.nickname, 'Client'),
    p.pronouns, p.support_goals, p.custom_onboarding_goals, p.onboarding_goals,
    p.session_format, p.typical_availability, p.support_preference, p.age_range, p.country,
    cif.presenting_concerns, cif.relevant_history, cif.current_medications,
    cif.safety_considerations, cif.goals_for_therapy, cif.submitted_at, cif.client_age
  FROM public.client_requests cr
  LEFT JOIN public.profiles p ON p.id = cr.client_user_id
  LEFT JOIN public.client_intake_forms cif ON cif.client_request_id = cr.id
  WHERE cr.id = _request_id AND cr.therapist_user_id = auth.uid();
$$;
REVOKE EXECUTE ON FUNCTION public.get_client_request_preview(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_client_request_preview(uuid) TO authenticated, service_role;