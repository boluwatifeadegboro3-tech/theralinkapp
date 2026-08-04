CREATE OR REPLACE FUNCTION public.set_own_discoverability(_discoverable boolean)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'unauthenticated';
  END IF;

  IF NOT (public.has_role(_uid, 'therapist') OR public.has_role(_uid, 'admin')) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  UPDATE public.profiles
  SET discoverable = _discoverable,
      discoverable_status = CASE WHEN _discoverable THEN 'approved' ELSE 'none' END,
      discoverable_submitted_at = CASE WHEN _discoverable THEN now() ELSE discoverable_submitted_at END,
      discoverable_rejection_reason = NULL
  WHERE id = _uid;

  RETURN _discoverable;
END;
$$;

REVOKE ALL ON FUNCTION public.set_own_discoverability(boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_own_discoverability(boolean) TO authenticated;