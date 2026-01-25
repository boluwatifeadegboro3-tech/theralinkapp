
-- Fix overly permissive analytics_events INSERT policy
-- The current policy allows anyone to insert, but should require user_id to match auth.uid() if provided

DROP POLICY IF EXISTS "Anyone can insert analytics events" ON public.analytics_events;

-- Allow authenticated users to insert their own events, or anonymous events with anonymous_id
CREATE POLICY "Users can insert analytics events"
ON public.analytics_events
FOR INSERT
TO authenticated
WITH CHECK (user_id IS NULL OR user_id = auth.uid());

-- Allow anonymous users to insert events with only anonymous_id (no user_id)
CREATE POLICY "Anonymous users can insert analytics events"
ON public.analytics_events
FOR INSERT
TO anon
WITH CHECK (user_id IS NULL);
