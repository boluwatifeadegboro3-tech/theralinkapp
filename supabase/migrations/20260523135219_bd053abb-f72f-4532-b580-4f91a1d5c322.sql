
-- Allow users to insert their own risk flags (used by client-side check-in flow)
CREATE POLICY "Users can insert own risk flags"
ON public.risk_flags
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Drop the redundant/confusing INSERT policy on user_roles.
-- The "Admins can manage all roles" ALL policy already covers admin inserts.
-- Removing this ensures role grants happen exclusively via service_role
-- (trusted server-side code), eliminating any privilege-escalation surface.
DROP POLICY IF EXISTS "Only admins can insert roles" ON public.user_roles;
