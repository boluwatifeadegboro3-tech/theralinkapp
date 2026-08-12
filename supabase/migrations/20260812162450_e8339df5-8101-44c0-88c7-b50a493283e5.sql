CREATE OR REPLACE FUNCTION public.enforce_profile_protected_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _controlled_discoverability_update boolean :=
    current_setting('theralink.controlled_discoverability_update', true) = 'on'
    AND auth.uid() = OLD.id
    AND (public.has_role(auth.uid(), 'therapist') OR public.has_role(auth.uid(), 'admin'));
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  NEW.therapist_verified := OLD.therapist_verified;
  IF NOT _controlled_discoverability_update THEN
    NEW.discoverable := OLD.discoverable;
    NEW.discoverable_status := OLD.discoverable_status;
  END IF;
  NEW.profile_status := OLD.profile_status;
  NEW.verification_status := OLD.verification_status;
  NEW.is_banned := OLD.is_banned;
  NEW.suspended_until := OLD.suspended_until;
  NEW.moderation_reason := OLD.moderation_reason;
  NEW.moderation_updated_at := OLD.moderation_updated_at;
  NEW.moderation_updated_by := OLD.moderation_updated_by;
  NEW.strikes_count := OLD.strikes_count;

  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.prevent_protected_profile_field_updates()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  _controlled_discoverability_update boolean :=
    current_setting('theralink.controlled_discoverability_update', true) = 'on'
    AND auth.uid() = OLD.id
    AND (public.has_role(auth.uid(), 'therapist') OR public.has_role(auth.uid(), 'admin'));
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  NEW.is_banned := OLD.is_banned;
  NEW.strikes_count := OLD.strikes_count;
  NEW.suspended_until := OLD.suspended_until;
  NEW.therapist_verified := OLD.therapist_verified;
  IF NOT _controlled_discoverability_update THEN
    NEW.discoverable_status := OLD.discoverable_status;
  END IF;
  NEW.moderation_reason := OLD.moderation_reason;
  NEW.moderation_updated_by := OLD.moderation_updated_by;

  RETURN NEW;
END;
$function$;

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
      discoverable_status = CASE WHEN _discoverable THEN 'approved' ELSE 'none' END,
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

REVOKE ALL ON FUNCTION public.set_own_discoverability(boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_own_discoverability(boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_own_discoverability(boolean) TO service_role;