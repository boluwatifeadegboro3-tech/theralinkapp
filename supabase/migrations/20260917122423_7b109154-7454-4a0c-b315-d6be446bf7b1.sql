-- 1. profiles: also freeze verified credential fields for non-admins once verified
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

  -- Once a therapist is verified, the verified credential details are staff-owned.
  -- Edits must go through the *_pending columns / re-verification flow instead.
  IF COALESCE(OLD.therapist_verified, false) THEN
    NEW.license_number := OLD.license_number;
    NEW.licensing_body := OLD.licensing_body;
    NEW.accreditation_body := OLD.accreditation_body;
    NEW.accreditation_number := OLD.accreditation_number;
    NEW.registration_number_verified_at := OLD.registration_number_verified_at;
  END IF;

  RETURN NEW;
END;
$function$;

-- 2. therapist_credentials: owners can never move their own review state
CREATE OR REPLACE FUNCTION public.enforce_credential_status_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    -- Review state is admin-only, regardless of who the row belongs to.
    NEW.status := OLD.status;
    NEW.reviewed_at := OLD.reviewed_at;
    NEW.reviewed_by := OLD.reviewed_by;
    NEW.rejection_reason := OLD.rejection_reason;
  ELSIF TG_OP = 'INSERT' THEN
    IF NEW.status IS NULL OR NEW.status IN ('approved', 'verified') THEN
      NEW.status := 'pending';
    END IF;
    NEW.reviewed_at := NULL;
    NEW.reviewed_by := NULL;
    NEW.rejection_reason := NULL;
  END IF;

  RETURN NEW;
END;
$function$;

-- 3. circle_waitlist_invites: users may only respond to a live invite
DROP POLICY IF EXISTS "Users can update own waitlist invites" ON public.circle_waitlist_invites;

CREATE POLICY "Users can respond to own waitlist invites"
ON public.circle_waitlist_invites
FOR UPDATE
TO authenticated
USING (
  auth.uid() = user_id
  AND status = 'pending'
  AND expires_at > now()
)
WITH CHECK (
  auth.uid() = user_id
  AND status IN ('accepted', 'declined')
);