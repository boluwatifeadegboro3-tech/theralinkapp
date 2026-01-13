-- Create a helper function to check if a user is an active member of a circle
CREATE OR REPLACE FUNCTION public.is_active_circle_member(_user_id uuid, _circle_id uuid)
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

-- Create a function to get circles with meeting link only for authorized users
-- (active members, moderators, or admins)
CREATE OR REPLACE FUNCTION public.get_circle_meeting_link(_circle_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    CASE 
      WHEN is_active_circle_member(auth.uid(), _circle_id)
        OR is_circle_moderator(_circle_id, auth.uid())
        OR has_role(auth.uid(), 'admin')
        OR has_role(auth.uid(), 'moderator')
      THEN (SELECT meeting_link FROM public.circles WHERE id = _circle_id)
      ELSE NULL
    END
$$;