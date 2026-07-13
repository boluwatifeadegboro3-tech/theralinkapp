
-- 1) agenda_templates: restrict SELECT to admins + assigned moderators of circles using the template
DROP POLICY IF EXISTS "Staff can view agenda templates" ON public.agenda_templates;

CREATE POLICY "Admins and assigned moderators can view agenda templates"
ON public.agenda_templates
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::app_role)
  OR EXISTS (
    SELECT 1
    FROM public.circles c
    JOIN public.circle_moderator_assignments cma
      ON cma.circle_id = c.id
    WHERE c.agenda_template_id = agenda_templates.id
      AND cma.therapist_user_id = auth.uid()
      AND cma.status = 'active'
  )
);

-- 2) therapist_client_video_sessions: enforce active relationship consistently on all policies
DROP POLICY IF EXISTS "Clients can view video sessions with their therapist" ON public.therapist_client_video_sessions;
DROP POLICY IF EXISTS "Clients can update video sessions with their therapist" ON public.therapist_client_video_sessions;
DROP POLICY IF EXISTS "Therapists can view video sessions with their clients" ON public.therapist_client_video_sessions;
DROP POLICY IF EXISTS "Therapists can update video sessions for their clients" ON public.therapist_client_video_sessions;

CREATE POLICY "Clients can view video sessions with their therapist"
ON public.therapist_client_video_sessions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
  )
);

CREATE POLICY "Clients can update video sessions with their therapist"
ON public.therapist_client_video_sessions
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
  )
);

CREATE POLICY "Therapists can view video sessions with their clients"
ON public.therapist_client_video_sessions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.therapist_user_id = auth.uid()
      AND tc.status = 'active'
  )
);

CREATE POLICY "Therapists can update video sessions for their clients"
ON public.therapist_client_video_sessions
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.therapist_user_id = auth.uid()
      AND tc.status = 'active'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.therapist_user_id = auth.uid()
      AND tc.status = 'active'
  )
);
