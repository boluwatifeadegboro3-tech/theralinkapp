-- 1. Revoke anon privileges on profiles and therapist_credentials (therapist_impersonation_open_issue)
REVOKE ALL ON public.profiles FROM anon;
REVOKE ALL ON public.therapist_credentials FROM anon;

-- 2. Prevent self-elevation on profiles: protect therapist_verified, discoverable_status, discoverable, profile_status, verification_status,
--    is_banned, suspended_until, moderation_reason, moderation_updated_at, moderation_updated_by, strikes_count
CREATE OR REPLACE FUNCTION public.enforce_profile_protected_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  -- Revert protected boolean/enum-like columns to their old values
  NEW.therapist_verified := OLD.therapist_verified;
  NEW.discoverable := OLD.discoverable;
  NEW.discoverable_status := OLD.discoverable_status;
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
$$;

DROP TRIGGER IF EXISTS enforce_profile_protected_columns ON public.profiles;
CREATE TRIGGER enforce_profile_protected_columns
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.enforce_profile_protected_columns();

-- 3. Prevent therapists from setting their own credential status to approved/verified
CREATE OR REPLACE FUNCTION public.enforce_credential_status_guard()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' AND OLD.therapist_user_id = auth.uid() THEN
    IF NEW.status IN ('approved', 'verified') THEN
      NEW.status := OLD.status;
    END IF;
    NEW.reviewed_at := OLD.reviewed_at;
    NEW.reviewed_by := OLD.reviewed_by;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_credential_status_guard ON public.therapist_credentials;
CREATE TRIGGER enforce_credential_status_guard
BEFORE INSERT OR UPDATE ON public.therapist_credentials
FOR EACH ROW
EXECUTE FUNCTION public.enforce_credential_status_guard();

-- 4. Tighten video session client-side policy: clients may only cancel (video_sessions_client_status_check)
DROP POLICY IF EXISTS "Clients can update video sessions with their therapist" ON public.therapist_client_video_sessions;
CREATE POLICY "Clients can update video sessions with their therapist"
ON public.therapist_client_video_sessions
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
  )
  AND status = ANY (ARRAY['scheduled', 'in_progress'])
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
  )
  AND status = 'cancelled'
);

-- 5. Ensure grants are explicit for the affected tables
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.therapist_credentials TO authenticated;
GRANT ALL ON public.therapist_credentials TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.therapist_client_video_sessions TO authenticated;
GRANT ALL ON public.therapist_client_video_sessions TO service_role;
