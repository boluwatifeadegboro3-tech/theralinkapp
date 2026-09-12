-- Moderator "resolve flag" and "add strike" actions silently no-op today:
-- - risk_flags now has a moderator UPDATE policy (added 20260902032308), so
--   the resolve itself works, but the accompanying moderation_logs insert
--   in Moderator.tsx has no circle_id, and the INSERT policy on
--   moderation_logs requires has_role(admin) OR is_circle_moderator(circle_id,
--   auth.uid()) — with circle_id NULL that's always false for a moderator,
--   so the audit-trail write is rejected by RLS with the error swallowed.
-- - profiles has no moderator UPDATE policy at all, so a moderator's
--   strikes_count update matches zero rows (no error, just silently writes
--   nothing); even with a policy, enforce_profile_protected_columns() and
--   prevent_protected_profile_field_updates() unconditionally revert
--   strikes_count for anyone who isn't an admin.
--
-- Fix: two narrow SECURITY DEFINER RPCs that verify the caller is a
-- moderator or admin, perform the write, and log it atomically — and a
-- moderator-only carve-out in the two profile-protection triggers so the
-- strikes_count write these RPCs make isn't reverted. Every other
-- protected column (is_banned, verification_status, therapist_verified,
-- etc.) stays admin-only.

CREATE OR REPLACE FUNCTION public.moderator_resolve_risk_flag(
  p_flag_id uuid,
  p_notes text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT (has_role(auth.uid(), 'moderator'::app_role) OR has_role(auth.uid(), 'admin'::app_role)) THEN
    RAISE EXCEPTION 'Not authorised' USING ERRCODE = '42501';
  END IF;

  UPDATE public.risk_flags SET resolved = true WHERE id = p_flag_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Risk flag not found';
  END IF;

  IF p_notes IS NOT NULL AND btrim(p_notes) <> '' THEN
    INSERT INTO public.moderation_logs (moderator_user_id, incident_type, notes)
    VALUES (auth.uid(), 'other', 'Risk flag resolved: ' || btrim(p_notes));
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.moderator_resolve_risk_flag(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.moderator_resolve_risk_flag(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.moderator_add_strike(
  p_user_id uuid,
  p_reason text DEFAULT NULL
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_new_count integer;
BEGIN
  IF NOT (has_role(auth.uid(), 'moderator'::app_role) OR has_role(auth.uid(), 'admin'::app_role)) THEN
    RAISE EXCEPTION 'Not authorised' USING ERRCODE = '42501';
  END IF;

  PERFORM set_config('theralink.moderator_strike_update', 'on', true);

  UPDATE public.profiles
  SET strikes_count = COALESCE(strikes_count, 0) + 1
  WHERE id = p_user_id
  RETURNING strikes_count INTO v_new_count;

  PERFORM set_config('theralink.moderator_strike_update', 'off', true);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  INSERT INTO public.moderation_logs (moderator_user_id, user_id, incident_type, notes)
  VALUES (
    auth.uid(),
    p_user_id,
    'other',
    'Strike added. Total strikes: ' || v_new_count
      || CASE WHEN p_reason IS NOT NULL AND btrim(p_reason) <> '' THEN '. Reason: ' || btrim(p_reason) ELSE '' END
  );

  RETURN v_new_count;
END;
$$;

REVOKE ALL ON FUNCTION public.moderator_add_strike(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.moderator_add_strike(uuid, text) TO authenticated;

-- Moderator carve-out: only strikes_count, only via the flag set by
-- moderator_add_strike above (so a moderator can't set this flag
-- themselves via a direct UPDATE and unlock the other protected columns —
-- an ordinary client-side .update() call never sets this session config).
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
  _moderator_strike_update boolean :=
    current_setting('theralink.moderator_strike_update', true) = 'on'
    AND public.has_role(auth.uid(), 'moderator'::app_role);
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
  IF NOT _moderator_strike_update THEN
    NEW.strikes_count := OLD.strikes_count;
  END IF;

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
  _moderator_strike_update boolean :=
    current_setting('theralink.moderator_strike_update', true) = 'on'
    AND public.has_role(auth.uid(), 'moderator'::app_role);
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  NEW.is_banned := OLD.is_banned;
  IF NOT _moderator_strike_update THEN
    NEW.strikes_count := OLD.strikes_count;
  END IF;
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
