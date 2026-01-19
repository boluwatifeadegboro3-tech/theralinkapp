-- Create a SECURITY DEFINER function to check circle membership without recursion
CREATE OR REPLACE FUNCTION public.user_is_active_member_of_circle(_user_id uuid, _circle_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.circle_members
    WHERE user_id = _user_id
      AND circle_id = _circle_id
      AND status = 'active'
  )
$$;

-- Drop the existing problematic policy
DROP POLICY IF EXISTS "Users can view circle members" ON public.circle_members;

-- Create the fixed policy using the SECURITY DEFINER function
CREATE POLICY "Users can view circle members"
ON public.circle_members
FOR SELECT
USING (
  auth.uid() = user_id
  OR user_is_active_member_of_circle(auth.uid(), circle_id)
  OR has_role(auth.uid(), 'admin'::app_role)
  OR has_role(auth.uid(), 'moderator'::app_role)
);