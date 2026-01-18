-- Create a secure public view that excludes meeting_link
CREATE VIEW public.circles_public
WITH (security_invoker=on) AS
  SELECT 
    id, title, topic, description, timezone, schedule_text, 
    max_size, moderator_user_id, created_at, agenda_template_id, 
    circle_label, day_of_week, start_time
  FROM public.circles;

-- Grant SELECT on the view to authenticated and anon users
GRANT SELECT ON public.circles_public TO authenticated, anon;

-- Drop the overly permissive public SELECT policy
DROP POLICY IF EXISTS "Everyone can view circles" ON public.circles;

-- Create restricted SELECT policy - only admins, moderators, and circle moderators
CREATE POLICY "Authorized users can view circles" 
ON public.circles 
FOR SELECT 
USING (
  has_role(auth.uid(), 'admin'::app_role) OR 
  has_role(auth.uid(), 'moderator'::app_role) OR 
  moderator_user_id = auth.uid()
);