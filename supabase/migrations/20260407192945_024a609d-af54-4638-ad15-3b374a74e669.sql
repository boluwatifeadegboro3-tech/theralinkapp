
-- Remove the permissive policy we just created
DROP POLICY IF EXISTS "Users can read token by value" ON public.therapist_invite_tokens;

-- Create a secure RPC function for token lookup (used by join flow)
CREATE OR REPLACE FUNCTION public.lookup_invite_token(p_token uuid)
RETURNS TABLE(therapist_user_id uuid, used_by uuid, expires_at timestamp with time zone)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT t.therapist_user_id, t.used_by, t.expires_at
  FROM therapist_invite_tokens t
  WHERE t.token = p_token
  LIMIT 1;
END;
$$;
