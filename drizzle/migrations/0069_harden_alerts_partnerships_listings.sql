DROP POLICY IF EXISTS "Clients create their own alerts" ON public.safeguarding_alerts;
CREATE POLICY "Clients create their own alerts" ON public.safeguarding_alerts
FOR INSERT TO authenticated
WITH CHECK (client_user_id = auth.uid() AND reviewed_at IS NULL AND reviewed_by IS NULL);

DROP POLICY IF EXISTS "Users can create partnerships" ON public.accountability_partners;
CREATE POLICY "Users can create partnerships" ON public.accountability_partners
FOR INSERT TO authenticated
WITH CHECK (auth.uid() = initiated_by AND (auth.uid() = user_a OR auth.uid() = user_b) AND status = 'pending');

CREATE OR REPLACE FUNCTION public.set_own_discoverability(_discoverable boolean)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  _uid uuid := auth.uid();
  _saved boolean;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'unauthenticated';
  END IF;
  IF NOT (public.has_role(_uid, 'therapist') OR public.has_role(_uid, 'admin')) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  PERFORM set_config('theralink.controlled_discoverability_update', 'on', true);

  UPDATE public.profiles
  SET discoverable = _discoverable,
      discoverable_status = CASE
        WHEN NOT _discoverable THEN 'none'
        WHEN discoverable_status = 'approved' THEN 'approved'
        ELSE 'pending' END,
      discoverable_submitted_at = CASE WHEN _discoverable THEN now() ELSE discoverable_submitted_at END,
      discoverable_rejection_reason = NULL
  WHERE id = _uid
  RETURNING discoverable INTO _saved;

  PERFORM set_config('theralink.controlled_discoverability_update', 'off', true);

  IF _saved IS DISTINCT FROM _discoverable THEN
    RAISE EXCEPTION 'listing update was not persisted';
  END IF;
  RETURN _saved;
END;
$function$;