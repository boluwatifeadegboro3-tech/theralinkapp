
CREATE OR REPLACE FUNCTION public.accept_invite_token(p_token text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_therapist_id uuid;
  v_used_by uuid;
  v_expires_at timestamptz;
BEGIN
  SELECT t.therapist_user_id, t.used_by, t.expires_at
    INTO v_therapist_id, v_used_by, v_expires_at
  FROM public.therapist_invite_tokens t
  WHERE t.token = p_token;

  IF v_therapist_id IS NULL THEN RAISE EXCEPTION 'Invalid invite token'; END IF;
  IF v_used_by IS NOT NULL AND v_used_by <> auth.uid() THEN RAISE EXCEPTION 'Token already used'; END IF;
  IF v_expires_at < now() THEN RAISE EXCEPTION 'Token expired'; END IF;

  UPDATE public.therapist_invite_tokens
     SET used_by = auth.uid()
   WHERE token = p_token;

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (v_therapist_id, auth.uid(), 'active', now())
  ON CONFLICT (therapist_user_id, client_user_id)
  DO UPDATE SET status = 'active',
                connected_at = COALESCE(public.therapist_clients.connected_at, now());

  RETURN v_therapist_id;
END;
$function$;

-- Backfill: reactivate the stuck client-therapist relationship
UPDATE public.therapist_clients
   SET status = 'active',
       connected_at = COALESCE(connected_at, now())
 WHERE client_user_id = 'c0891ece-e3ff-4ae9-80ba-9f3f557f6476'
   AND therapist_user_id = '629c04e2-abe8-4de0-949f-7b064793aa26'
   AND status = 'ended';
