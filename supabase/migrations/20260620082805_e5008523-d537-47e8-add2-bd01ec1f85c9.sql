
-- 1. Admin UPDATE policy on profiles (allows admins to moderate other users)
CREATE POLICY "Admins can update any profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 2. Prevent users from self-modifying moderation/trust fields
CREATE OR REPLACE FUNCTION public.prevent_protected_profile_field_updates()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Admins bypass these protections
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  -- Freeze moderation/trust fields for non-admin updates
  NEW.is_banned := OLD.is_banned;
  NEW.strikes_count := OLD.strikes_count;
  NEW.suspended_until := OLD.suspended_until;
  NEW.therapist_verified := OLD.therapist_verified;
  NEW.discoverable_status := OLD.discoverable_status;
  NEW.moderation_reason := OLD.moderation_reason;
  NEW.moderation_updated_by := OLD.moderation_updated_by;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_protected_profile_field_updates ON public.profiles;
CREATE TRIGGER trg_prevent_protected_profile_field_updates
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_protected_profile_field_updates();

-- 3. Prevent clients from overwriting therapist-authored fields on weekly_recaps
CREATE OR REPLACE FUNCTION public.protect_weekly_recap_therapist_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- If updater is the client (not the therapist), freeze therapist-authored fields
  IF auth.uid() = NEW.client_id AND (NEW.therapist_id IS NULL OR auth.uid() <> NEW.therapist_id) THEN
    NEW.therapist_summary := OLD.therapist_summary;
    NEW.payload := OLD.payload;
    NEW.therapist_id := OLD.therapist_id;
    NEW.client_id := OLD.client_id;
    NEW.week_start := OLD.week_start;
    NEW.week_end := OLD.week_end;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_weekly_recap_therapist_fields ON public.weekly_recaps;
CREATE TRIGGER trg_protect_weekly_recap_therapist_fields
BEFORE UPDATE ON public.weekly_recaps
FOR EACH ROW
EXECUTE FUNCTION public.protect_weekly_recap_therapist_fields();
