-- =====================================================
-- SECURITY FIX: Harden profile email access and therapist application access
-- =====================================================

-- 1. Drop existing function that has conflicting return type
DROP FUNCTION IF EXISTS public.get_client_profile_for_therapist(uuid, uuid);

-- 2. Ensure client_profiles_safe view exists and is properly secured
DROP VIEW IF EXISTS public.client_profiles_safe;

CREATE VIEW public.client_profiles_safe
WITH (security_barrier = true, security_invoker = on) AS
SELECT 
  p.id,
  p.nickname,
  p.created_at,
  p.energy_level,
  p.intensity_level,
  p.timezone,
  p.onboarding_completed,
  p.baseline_assessment_completed,
  p.support_goals,
  p.coping_patterns,
  p.country
  -- Email is explicitly excluded for privacy
FROM public.profiles p;

-- Grant access only to authenticated users
REVOKE ALL ON public.client_profiles_safe FROM PUBLIC;
REVOKE ALL ON public.client_profiles_safe FROM anon;
GRANT SELECT ON public.client_profiles_safe TO authenticated;

COMMENT ON VIEW public.client_profiles_safe IS 'Secure view of client profiles that excludes email addresses. Use this for therapist/moderator access to client data.';

-- 3. Create a helper function to check if a user can view profile emails
CREATE OR REPLACE FUNCTION public.can_view_profile_email(_viewer_id uuid, _profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    -- User is viewing their own profile
    _viewer_id = _profile_id
    OR 
    -- User is an admin
    public.has_role(_viewer_id, 'admin'::app_role)
$$;

COMMENT ON FUNCTION public.can_view_profile_email IS 'Determines if a viewer can see the email of a profile. Returns true only for profile owner or admins.';

-- 4. Create a secure function for therapists to get client info without email
CREATE OR REPLACE FUNCTION public.get_client_profile_for_therapist(
  p_therapist_id uuid,
  p_client_id uuid
)
RETURNS TABLE (
  id uuid,
  nickname text,
  energy_level text,
  intensity_level text,
  timezone text,
  support_goals text[],
  coping_patterns text[],
  country text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verify therapist has active relationship with client
  IF NOT EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = p_therapist_id
    AND tc.client_user_id = p_client_id
    AND tc.status IN ('active', 'pending')
  ) THEN
    RETURN; -- Return empty if no valid relationship
  END IF;

  -- Log access for HIPAA compliance
  INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
  VALUES (
    'profiles',
    'therapist_client_lookup',
    p_client_id,
    p_therapist_id,
    jsonb_build_object('access_type', 'therapist_client_profile_view')
  );

  -- Return client profile without email
  RETURN QUERY
  SELECT 
    p.id,
    p.nickname,
    p.energy_level,
    p.intensity_level,
    p.timezone,
    p.support_goals,
    p.coping_patterns,
    p.country
  FROM public.profiles p
  WHERE p.id = p_client_id;
END;
$$;

COMMENT ON FUNCTION public.get_client_profile_for_therapist IS 'Secure function for therapists to access client profile data without email. Includes audit logging.';

-- 5. Ensure therapist_applications_safe view is properly configured
DROP VIEW IF EXISTS public.therapist_applications_safe;

CREATE VIEW public.therapist_applications_safe
WITH (security_barrier = true, security_invoker = on) AS
SELECT 
  id,
  user_id,
  -- Mask full name: show only first initial + asterisks
  CASE 
    WHEN full_name IS NOT NULL THEN LEFT(full_name, 1) || '***'
    ELSE NULL 
  END AS full_name_masked,
  professional_title,
  license_type,
  -- Mask license number: show only last 4 characters
  CASE 
    WHEN license_number IS NOT NULL THEN '***' || RIGHT(license_number, 4)
    ELSE NULL 
  END AS license_number_masked,
  license_state,
  license_expiry,
  specialties,
  bio,
  years_experience,
  degree,
  institution,
  graduation_year,
  -- Mask phone: show only last 4 digits
  CASE 
    WHEN phone IS NOT NULL THEN '***-***-' || RIGHT(REGEXP_REPLACE(phone, '[^0-9]', '', 'g'), 4)
    ELSE NULL 
  END AS phone_masked,
  website,
  hourly_rate,
  status,
  submitted_at,
  reviewed_at,
  reviewed_by,
  rejection_reason
  -- address fields completely excluded
FROM public.therapist_applications;

-- Grant access to authenticated users
REVOKE ALL ON public.therapist_applications_safe FROM PUBLIC;
REVOKE ALL ON public.therapist_applications_safe FROM anon;
GRANT SELECT ON public.therapist_applications_safe TO authenticated;

COMMENT ON VIEW public.therapist_applications_safe IS 'Secure view of therapist applications with PII masked. Full name, phone, and license numbers are partially masked. Address is excluded.';

-- 6. Update the therapist_profiles_public view to ensure it's hardened
DROP VIEW IF EXISTS public.therapist_profiles_public;

CREATE VIEW public.therapist_profiles_public
WITH (security_barrier = true, security_invoker = on) AS
SELECT 
  p.id,
  p.nickname,
  p.therapist_bio,
  p.therapist_specialties,
  p.therapist_available,
  p.therapist_verified,
  p.therapist_hourly_rate,
  p.therapist_avatar_url
  -- Email explicitly excluded
FROM public.profiles p
WHERE p.therapist_available = true;

REVOKE ALL ON public.therapist_profiles_public FROM PUBLIC;
REVOKE ALL ON public.therapist_profiles_public FROM anon;
GRANT SELECT ON public.therapist_profiles_public TO authenticated;

COMMENT ON VIEW public.therapist_profiles_public IS 'Public view of therapist profiles for marketplace. Email and sensitive fields are excluded.';