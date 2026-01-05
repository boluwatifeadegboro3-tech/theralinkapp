-- Fix 1: Restrict circle_waitlist_invites INSERT policy
-- The current policy allows any authenticated user to insert invites
DROP POLICY IF EXISTS "System can insert waitlist invites" ON public.circle_waitlist_invites;

CREATE POLICY "System can insert valid waitlist invites"
ON public.circle_waitlist_invites
FOR INSERT
WITH CHECK (
  -- Verify user_id is on waitlist for this circle
  EXISTS (
    SELECT 1 FROM public.circle_members
    WHERE circle_id = circle_waitlist_invites.circle_id
    AND user_id = circle_waitlist_invites.user_id
    AND status = 'waitlist'
  )
  AND
  -- Verify no existing pending invite for this user/circle combination
  NOT EXISTS (
    SELECT 1 FROM public.circle_waitlist_invites cwi
    WHERE cwi.user_id = circle_waitlist_invites.user_id
    AND cwi.circle_id = circle_waitlist_invites.circle_id
    AND cwi.status = 'pending'
  )
);

-- Fix 2: Restrict circle_members SELECT policy
-- The current policy exposes who is in mental health support groups to all users
DROP POLICY IF EXISTS "Users can view circle members" ON public.circle_members;

-- Allow users to see their own memberships, co-members in same circles, or admins/moderators
CREATE POLICY "Users can view circle members"
ON public.circle_members
FOR SELECT
USING (
  -- User can see their own memberships
  auth.uid() = user_id
  OR
  -- User can see co-members in circles they are active in
  EXISTS (
    SELECT 1 FROM public.circle_members cm
    WHERE cm.circle_id = circle_members.circle_id
    AND cm.user_id = auth.uid()
    AND cm.status = 'active'
  )
  OR
  -- Admins and moderators can see all members
  has_role(auth.uid(), 'admin')
  OR
  has_role(auth.uid(), 'moderator')
);