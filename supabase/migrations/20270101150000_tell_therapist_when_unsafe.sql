-- Someone who taps "I don't want to be here" in Feeling low is led to a person.
-- Their connected therapist now gets the same safety alert as for typed words.
-- With no therapist nothing is written, because nobody would read it.
-- Returns true only when a therapist is told, so the screen never claims more.
-- Safe to run more than once.
CREATE OR REPLACE FUNCTION public.tell_therapist_not_safe()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_reason constant text := 'Answer in a Moment: chose "I don''t want to be here" in Feeling low';
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'Not signed in' USING ERRCODE = '42501'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.therapist_clients
                 WHERE client_user_id = v_user AND status = 'active' AND therapist_user_id IS NOT NULL) THEN
    RETURN false;
  END IF;
  -- Going back and forth, or two taps at once, is one alert an hour.
  PERFORM pg_advisory_xact_lock(hashtext('tell_therapist_not_safe'), hashtext(v_user::text));
  IF NOT EXISTS (SELECT 1 FROM public.risk_flags
                 WHERE user_id = v_user AND reason = v_reason AND resolved = false
                   AND created_at > now() - interval '1 hour') THEN
    INSERT INTO public.risk_flags (user_id, reason, resolved) VALUES (v_user, v_reason, false);
  END IF;
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.tell_therapist_not_safe() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.tell_therapist_not_safe() TO authenticated;
