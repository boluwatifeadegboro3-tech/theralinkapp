-- Update the is_active_circle_member function to also check for observers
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
      AND (status = 'active' OR status = 'observer')
  )
$$;