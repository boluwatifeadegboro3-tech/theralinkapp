CREATE OR REPLACE FUNCTION public._note_client_limit_attempt(_therapist uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
BEGIN
  IF _therapist IS NULL THEN RETURN; END IF;
  -- One notice a day at most, however many times people retry.
  PERFORM 1 FROM public.profiles WHERE id = _therapist FOR UPDATE;
  IF EXISTS (SELECT 1 FROM public.notifications WHERE user_id = _therapist AND kind = 'client_limit_attempt' AND created_at > now() - interval '24 hours') THEN RETURN; END IF;
  INSERT INTO public.notifications (user_id, kind, title, body, route, data)
  VALUES (_therapist, 'client_limit_attempt', 'A client tried to connect',
    'Someone tried to connect with you, but your plan''s client list is full. Upgrade your plan to accept new clients.',
    '/therapist?view=admin&section=plan', '{}'::jsonb);
EXCEPTION WHEN OTHERS THEN NULL;
END $fn$;
REVOKE ALL ON FUNCTION public._note_client_limit_attempt(uuid) FROM PUBLIC, anon, authenticated;