-- Create a secure function to look up a single user by exact email match
-- This prevents email harvesting while still allowing therapist invites
CREATE OR REPLACE FUNCTION public.lookup_profile_by_email(_email text)
RETURNS TABLE(id uuid, email text, nickname text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only allow therapists or admins to use this function
  IF NOT has_role(auth.uid(), 'therapist') AND NOT has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Unauthorized: Therapist role required';
  END IF;
  
  -- Return only the exact match (prevents wildcards/harvesting)
  RETURN QUERY
  SELECT p.id, p.email, p.nickname
  FROM profiles p
  WHERE LOWER(p.email) = LOWER(_email)
  LIMIT 1;
END;
$$;

-- Drop the overly permissive therapist policy
DROP POLICY IF EXISTS "Therapists can view profiles by email for invites" ON public.profiles;

-- Create a view for the therapist marketplace with only public-safe data
CREATE OR REPLACE VIEW public.therapist_profiles_public
WITH (security_invoker=on) AS
SELECT 
  id,
  nickname,
  therapist_bio,
  therapist_specialties,
  therapist_hourly_rate,
  therapist_available,
  therapist_verified,
  therapist_avatar_url
FROM public.profiles
WHERE therapist_available = true OR therapist_verified = true;