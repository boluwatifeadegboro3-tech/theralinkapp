CREATE OR REPLACE FUNCTION public.rotate_invite_token()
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

  IF NOT (
    public.is_verified_therapist(v_uid)
    OR EXISTS (SELECT 1 FROM public.profiles WHERE id = v_uid AND intent_role = 'therapist')
  ) THEN
    RAISE EXCEPTION 'Only therapists can rotate invite links';
  END IF;

  UPDATE public.therapist_invite_tokens
  SET expires_at = now()
  WHERE therapist_user_id = v_uid
    AND used_by IS NULL
    AND expires_at > now();

  INSERT INTO public.therapist_invite_tokens (therapist_user_id)
  VALUES (v_uid)
  RETURNING token INTO v_token;

  RETURN v_token;
END;
$function$;