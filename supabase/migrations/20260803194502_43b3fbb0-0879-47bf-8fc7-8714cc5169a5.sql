REVOKE ALL ON public.user_intelligence_profile FROM anon;
REVOKE ALL ON public.client_invitations FROM anon;
REVOKE ALL ON public.therapist_client_video_sessions FROM anon;
REVOKE ALL ON public.therapist_clients FROM anon;
REVOKE ALL ON public.therapist_invite_tokens FROM anon;

-- Ensure authenticated and service_role still have needed access
GRANT SELECT ON public.user_intelligence_profile TO authenticated;
GRANT ALL ON public.user_intelligence_profile TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.client_invitations TO authenticated;
GRANT ALL ON public.client_invitations TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.therapist_client_video_sessions TO authenticated;
GRANT ALL ON public.therapist_client_video_sessions TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.therapist_clients TO authenticated;
GRANT ALL ON public.therapist_clients TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.therapist_invite_tokens TO authenticated;
GRANT ALL ON public.therapist_invite_tokens TO service_role;

-- Fix therapist_client_video_sessions policies to use authenticated role and consistent active status
DROP POLICY IF EXISTS "Clients can view video sessions with their therapist" ON public.therapist_client_video_sessions;
DROP POLICY IF EXISTS "Clients can update video sessions with their therapist" ON public.therapist_client_video_sessions;
DROP POLICY IF EXISTS "Therapists can create video sessions for their clients" ON public.therapist_client_video_sessions;
DROP POLICY IF EXISTS "Therapists can update video sessions for their clients" ON public.therapist_client_video_sessions;
DROP POLICY IF EXISTS "Therapists can view video sessions with their clients" ON public.therapist_client_video_sessions;

CREATE POLICY "Clients can view video sessions with their therapist"
  ON public.therapist_client_video_sessions
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.id = therapist_client_video_sessions.therapist_client_id
        AND tc.client_user_id = auth.uid()
        AND tc.status = 'active'
    )
    AND status IN ('scheduled', 'in_progress', 'completed')
    AND status NOT IN ('cancelled', 'no_show', 'deleted')
  );

CREATE POLICY "Clients can update video sessions with their therapist"
  ON public.therapist_client_video_sessions
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.id = therapist_client_video_sessions.therapist_client_id
        AND tc.client_user_id = auth.uid()
        AND tc.status = 'active'
    )
    AND status IN ('scheduled', 'in_progress')
    AND status NOT IN ('cancelled', 'no_show', 'deleted', 'completed')
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.id = therapist_client_video_sessions.therapist_client_id
        AND tc.client_user_id = auth.uid()
        AND tc.status = 'active'
    )
    AND status IN ('scheduled', 'in_progress')
    AND status NOT IN ('cancelled', 'no_show', 'deleted', 'completed')
  );

CREATE POLICY "Therapists can create video sessions for their clients"
  ON public.therapist_client_video_sessions
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.id = therapist_client_video_sessions.therapist_client_id
        AND tc.therapist_user_id = auth.uid()
        AND tc.status = 'active'
    )
    AND created_by = auth.uid()
  );

CREATE POLICY "Therapists can update video sessions for their clients"
  ON public.therapist_client_video_sessions
  FOR UPDATE TO authenticated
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

CREATE POLICY "Therapists can view video sessions with their clients"
  ON public.therapist_client_video_sessions
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.id = therapist_client_video_sessions.therapist_client_id
        AND tc.therapist_user_id = auth.uid()
        AND tc.status = 'active'
    )
  );

-- Fix therapist_clients policies to use authenticated role
DROP POLICY IF EXISTS "Clients can request connection to therapists" ON public.therapist_clients;
DROP POLICY IF EXISTS "Clients can view own therapist connections" ON public.therapist_clients;
DROP POLICY IF EXISTS "Therapists can create client invitations" ON public.therapist_clients;
DROP POLICY IF EXISTS "Therapists can remove clients" ON public.therapist_clients;
DROP POLICY IF EXISTS "Therapists can update own client relationships" ON public.therapist_clients;
DROP POLICY IF EXISTS "Therapists can view own clients" ON public.therapist_clients;

CREATE POLICY "Clients can request connection to therapists"
  ON public.therapist_clients
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = client_user_id
    AND status = 'pending'
  );

CREATE POLICY "Clients can view own therapist connections"
  ON public.therapist_clients
  FOR SELECT TO authenticated
  USING (
    auth.uid() = client_user_id
  );

CREATE POLICY "Therapists can create client invitations"
  ON public.therapist_clients
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = therapist_user_id
    AND (public.has_role(auth.uid(), 'therapist') OR public.has_role(auth.uid(), 'admin'))
  );

CREATE POLICY "Therapists can remove clients"
  ON public.therapist_clients
  FOR DELETE TO authenticated
  USING (
    auth.uid() = therapist_user_id
  );

CREATE POLICY "Therapists can update own client relationships"
  ON public.therapist_clients
  FOR UPDATE TO authenticated
  USING (
    auth.uid() = therapist_user_id
  )
  WITH CHECK (
    auth.uid() = therapist_user_id
  );

CREATE POLICY "Therapists can view own clients"
  ON public.therapist_clients
  FOR SELECT TO authenticated
  USING (
    auth.uid() = therapist_user_id
  );

-- Fix client_invitations policies to use authenticated role
DROP POLICY IF EXISTS "Invited users can view their invitations" ON public.client_invitations;
DROP POLICY IF EXISTS "Therapists manage their own invitations" ON public.client_invitations;

CREATE POLICY "Invited users can view their invitations"
  ON public.client_invitations
  FOR SELECT TO authenticated
  USING (
    invited_user_id = auth.uid()
  );

CREATE POLICY "Therapists manage their own invitations"
  ON public.client_invitations
  FOR ALL TO authenticated
  USING (
    auth.uid() = therapist_user_id
    AND public.is_verified_therapist(auth.uid())
  )
  WITH CHECK (
    auth.uid() = therapist_user_id
    AND public.is_verified_therapist(auth.uid())
  );

-- Fix therapist_invite_tokens policies to use authenticated role
DROP POLICY IF EXISTS "Therapists can manage own invite tokens" ON public.therapist_invite_tokens;
DROP POLICY IF EXISTS "Therapists can read own invite tokens" ON public.therapist_invite_tokens;

CREATE POLICY "Therapists can manage own invite tokens"
  ON public.therapist_invite_tokens
  FOR ALL TO authenticated
  USING (
    auth.uid() = therapist_user_id
  )
  WITH CHECK (
    auth.uid() = therapist_user_id
  );

CREATE POLICY "Therapists can read own invite tokens"
  ON public.therapist_invite_tokens
  FOR SELECT TO authenticated
  USING (
    auth.uid() = therapist_user_id
  );

-- Fix user_intelligence_profile policy to authenticated and ensure no anon access
DROP POLICY IF EXISTS "Users read own intelligence profile" ON public.user_intelligence_profile;

CREATE POLICY "Users read own intelligence profile"
  ON public.user_intelligence_profile
  FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id
  );

-- Fix agenda_templates policy: already no anon grant, but ensure policy is strict and no public read
DROP POLICY IF EXISTS "Admins can manage agenda templates" ON public.agenda_templates;
DROP POLICY IF EXISTS "Assigned moderators can view agenda templates" ON public.agenda_templates;

CREATE POLICY "Admins can manage agenda templates"
  ON public.agenda_templates
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Assigned moderators can view agenda templates"
  ON public.agenda_templates
  FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'admin')
    OR EXISTS (
      SELECT 1 FROM public.circles c
      JOIN public.circle_moderator_assignments cma ON cma.circle_id = c.id
      WHERE c.agenda_template_id = agenda_templates.id
        AND cma.therapist_user_id = auth.uid()
        AND cma.status = 'active'
    )
  );