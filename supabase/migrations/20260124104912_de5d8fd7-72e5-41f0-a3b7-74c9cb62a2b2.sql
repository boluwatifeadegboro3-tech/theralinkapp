-- Fix overly permissive INSERT policy for message_notifications
-- Drop the permissive policy
DROP POLICY IF EXISTS "System can insert notifications" ON public.message_notifications;

-- Create proper INSERT policy - only allow inserting for notifications targeting the user
-- or from edge functions using service role
CREATE POLICY "Users can receive notifications" ON public.message_notifications
  FOR INSERT WITH CHECK (
    auth.uid() = user_id 
    OR auth.role() = 'service_role'
  );