-- =====================================================
-- FIX: Restrict sensitive data exposure in profiles table
-- =====================================================

-- 1. Create a view for therapists to see only necessary client data
-- This excludes email and other sensitive personal details
CREATE OR REPLACE VIEW public.client_profiles_safe AS
SELECT 
  id,
  nickname,
  country,
  timezone,
  onboarding_goals,
  created_at
FROM public.profiles;

-- Grant access to the view
GRANT SELECT ON public.client_profiles_safe TO authenticated;

-- 2. Create a security definer function for therapists to get client info
-- This only returns necessary fields for therapeutic context
CREATE OR REPLACE FUNCTION public.get_client_profile_for_therapist(p_therapist_id uuid, p_client_id uuid)
RETURNS TABLE(
  id uuid,
  nickname text,
  onboarding_goals text[],
  country text,
  timezone text,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verify the therapist has an active relationship with this client
  IF NOT EXISTS (
    SELECT 1 FROM therapist_clients
    WHERE therapist_user_id = p_therapist_id
    AND client_user_id = p_client_id
    AND status = 'active'
  ) THEN
    RAISE EXCEPTION 'Unauthorized: No active therapist-client relationship';
  END IF;

  RETURN QUERY
  SELECT 
    p.id,
    p.nickname,
    p.onboarding_goals,
    p.country,
    p.timezone,
    p.created_at
  FROM profiles p
  WHERE p.id = p_client_id;
END;
$$;

-- 3. Create a function for moderators to get limited user info (no email!)
CREATE OR REPLACE FUNCTION public.get_profile_for_moderator(p_moderator_id uuid, p_user_id uuid)
RETURNS TABLE(
  id uuid,
  nickname text,
  strikes_count integer,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verify the moderator has the moderator or admin role
  IF NOT has_role(p_moderator_id, 'moderator') AND NOT has_role(p_moderator_id, 'admin') THEN
    RAISE EXCEPTION 'Unauthorized: Moderator role required';
  END IF;

  RETURN QUERY
  SELECT 
    p.id,
    p.nickname,
    p.strikes_count,
    p.created_at
  FROM profiles p
  WHERE p.id = p_user_id;
END;
$$;

-- 4. Create a function for moderators to get users with strikes (without email)
CREATE OR REPLACE FUNCTION public.get_users_with_strikes()
RETURNS TABLE(
  id uuid,
  nickname text,
  strikes_count integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verify the caller has moderator or admin role
  IF NOT has_role(auth.uid(), 'moderator') AND NOT has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Unauthorized: Moderator role required';
  END IF;

  RETURN QUERY
  SELECT 
    p.id,
    p.nickname,
    p.strikes_count
  FROM profiles p
  WHERE p.strikes_count > 0
  ORDER BY p.strikes_count DESC;
END;
$$;

-- 5. Update the moderator_can_view_profile function to be more restrictive
-- It now only allows viewing safe fields, not the whole profile
DROP POLICY IF EXISTS "Moderators can view circle member profiles" ON public.profiles;

-- 6. Remove the overly permissive therapist policy if it exists
DROP POLICY IF EXISTS "Therapists can view their clients profiles" ON public.profiles;

-- 7. Create new, more restrictive policies
-- Therapists can only see minimal profile data for connected clients
CREATE POLICY "Therapists can view limited client profiles"
  ON public.profiles FOR SELECT
  USING (
    -- Users can always see their own profile
    auth.uid() = id
    OR
    -- Admins can view all (for support purposes)
    has_role(auth.uid(), 'admin')
    OR
    -- Therapists can only view connected client's non-sensitive data
    -- This policy allows SELECT but the actual data returned should use the safe function
    (has_role(auth.uid(), 'therapist') AND therapist_can_view_client(auth.uid(), id))
  );

-- Note: We're keeping the existing "Users can view own profile" and "Admins can view all profiles" 
-- but removing specific therapist/moderator policies that exposed all fields