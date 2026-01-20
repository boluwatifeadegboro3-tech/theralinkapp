-- Fix: Restrict moderation_logs INSERT to admins and moderators only
-- Regular circle members should not be able to create moderation logs

-- Step 1: Drop the overly permissive INSERT policy
DROP POLICY IF EXISTS "Moderators can create logs for assigned circles" ON public.moderation_logs;

-- Step 2: Create restricted INSERT policy (admins and circle moderators only)
CREATE POLICY "Moderators can create logs for assigned circles"
ON public.moderation_logs
FOR INSERT
WITH CHECK (
  has_role(auth.uid(), 'admin')
  OR
  is_circle_moderator(circle_id, auth.uid())
);