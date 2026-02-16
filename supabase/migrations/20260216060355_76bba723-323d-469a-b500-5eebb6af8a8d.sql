
-- Allow users to insert themselves as a member when joining via invite code
CREATE POLICY "Users can join org as member"
ON public.organization_members
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND role = 'member'
);
