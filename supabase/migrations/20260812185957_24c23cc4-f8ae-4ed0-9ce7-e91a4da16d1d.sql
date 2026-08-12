CREATE OR REPLACE FUNCTION public.get_or_create_invite_token()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_token text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Only a granted therapist/admin role counts. Self-editable profile fields
  -- (intent_role, professional_title, therapist_bio) must never be treated as
  -- proof of therapist status.
  IF NOT public.is_verified_therapist(v_uid) THEN
    RAISE EXCEPTION 'Only verified therapists can create invite links';
  END IF;

  SELECT t.token
  INTO v_token
  FROM public.therapist_invite_tokens t
  WHERE t.therapist_user_id = v_uid
    AND t.used_by IS NULL
    AND t.expires_at > now()
  ORDER BY t.created_at DESC
  LIMIT 1;

  IF v_token IS NULL THEN
    INSERT INTO public.therapist_invite_tokens (therapist_user_id)
    VALUES (v_uid)
    RETURNING token INTO v_token;
  END IF;

  RETURN v_token;
END;
$function$;