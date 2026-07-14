
-- Tighten therapist_clients invitation policy: remove self-attested therapist_verified escape hatch
DROP POLICY IF EXISTS "Therapists can create client invitations" ON public.therapist_clients;
CREATE POLICY "Therapists can create client invitations"
ON public.therapist_clients
FOR INSERT
WITH CHECK (
  auth.uid() = therapist_user_id
  AND (
    public.has_role(auth.uid(), 'therapist'::app_role)
    OR public.has_role(auth.uid(), 'admin'::app_role)
  )
);

-- Tighten therapist_client_video_sessions client policies: also require session status
DROP POLICY IF EXISTS "Clients can view video sessions with their therapist" ON public.therapist_client_video_sessions;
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
  AND therapist_client_video_sessions.status IN ('scheduled','in_progress','completed')
);

DROP POLICY IF EXISTS "Clients can update video sessions with their therapist" ON public.therapist_client_video_sessions;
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
  AND therapist_client_video_sessions.status IN ('scheduled','in_progress')
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.id = therapist_client_video_sessions.therapist_client_id
      AND tc.client_user_id = auth.uid()
      AND tc.status = 'active'
  )
  AND therapist_client_video_sessions.status IN ('scheduled','in_progress')
);
