-- Approved therapists can turn directory listing back on without a fresh review.
CREATE OR REPLACE FUNCTION public.set_own_discoverability(_discoverable boolean)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _saved boolean;
  _vetted boolean;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'unauthenticated'; END IF;
  IF NOT (public.has_role(_uid, 'therapist') OR public.has_role(_uid, 'admin')) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  _vetted := public.has_role(_uid, 'therapist') AND EXISTS (
    SELECT 1 FROM public.therapist_applications a WHERE a.user_id = _uid AND a.status = 'approved');

  PERFORM set_config('theralink.controlled_discoverability_update', 'on', true);
  UPDATE public.profiles
  SET discoverable = _discoverable,
      discoverable_status = CASE
        WHEN NOT _discoverable THEN CASE WHEN discoverable_status = 'approved' OR _vetted THEN 'approved' ELSE 'none' END
        WHEN discoverable_status = 'approved' OR _vetted THEN 'approved'
        ELSE 'pending' END,
      discoverable_submitted_at = CASE WHEN _discoverable THEN now() ELSE discoverable_submitted_at END,
      discoverable_rejection_reason = NULL
  WHERE id = _uid
  RETURNING discoverable INTO _saved;
  PERFORM set_config('theralink.controlled_discoverability_update', 'off', true);

  IF _saved IS DISTINCT FROM _discoverable THEN RAISE EXCEPTION 'listing update was not persisted'; END IF;
  RETURN _saved;
END;
$function$;
