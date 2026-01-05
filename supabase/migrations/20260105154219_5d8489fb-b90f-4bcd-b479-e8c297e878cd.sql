-- =============================================
-- SECURITY HARDENING: Address Warn-Level Issues
-- =============================================

-- 1. Create helper function to check if user is circle moderator
CREATE OR REPLACE FUNCTION public.is_circle_moderator(_circle_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.circles
    WHERE id = _circle_id AND moderator_user_id = _user_id
  )
$$;

-- 2. Create helper function to check if moderator can view a profile
CREATE OR REPLACE FUNCTION public.moderator_can_view_profile(_moderator_id uuid, _profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.circles c
    INNER JOIN public.circle_members cm ON cm.circle_id = c.id
    WHERE c.moderator_user_id = _moderator_id
    AND cm.user_id = _profile_id
  )
$$;

-- 3. Update moderation_logs policies for circle-specific access
DROP POLICY IF EXISTS "Moderators can view logs" ON public.moderation_logs;

CREATE POLICY "Moderators can view assigned circle logs"
ON public.moderation_logs
FOR SELECT
USING (
  has_role(auth.uid(), 'admin')
  OR
  is_circle_moderator(circle_id, auth.uid())
);

DROP POLICY IF EXISTS "Moderators can create logs" ON public.moderation_logs;

CREATE POLICY "Moderators can create logs for assigned circles"
ON public.moderation_logs
FOR INSERT
WITH CHECK (
  has_role(auth.uid(), 'admin')
  OR
  is_circle_moderator(circle_id, auth.uid())
  OR
  -- Allow users to report issues in circles they are active members of
  EXISTS (
    SELECT 1 FROM public.circle_members
    WHERE circle_id = moderation_logs.circle_id
    AND user_id = auth.uid()
    AND status = 'active'
  )
);

-- 4. Update profiles policy for moderator scope restriction
DROP POLICY IF EXISTS "Moderators can view all profiles" ON public.profiles;

CREATE POLICY "Moderators can view circle member profiles"
ON public.profiles
FOR SELECT
USING (
  has_role(auth.uid(), 'admin')
  OR
  moderator_can_view_profile(auth.uid(), id)
);

-- 5. Remove moderator access to risk_flags (admin-only for crisis management)
DROP POLICY IF EXISTS "Moderators can view risk flags" ON public.risk_flags;

-- 6. Add reporter_user_id column for user-submitted reports
ALTER TABLE public.moderation_logs
ADD COLUMN IF NOT EXISTS reporter_user_id uuid;

-- 7. Create audit_logs table for sensitive access tracking
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name text NOT NULL,
  operation text NOT NULL,
  record_id uuid,
  user_id uuid,
  accessed_at timestamp with time zone DEFAULT now(),
  details jsonb DEFAULT '{}'::jsonb
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view audit logs"
ON public.audit_logs
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "System can insert audit logs"
ON public.audit_logs
FOR INSERT
WITH CHECK (true);

-- 8. Create audit trigger function
CREATE OR REPLACE FUNCTION public.audit_sensitive_access()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
  VALUES (
    TG_TABLE_NAME,
    TG_OP,
    COALESCE(NEW.id, OLD.id),
    auth.uid(),
    jsonb_build_object(
      'timestamp', now(),
      'operation', TG_OP
    )
  );
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- 9. Apply audit triggers to sensitive tables
DROP TRIGGER IF EXISTS audit_risk_flags_access ON public.risk_flags;
CREATE TRIGGER audit_risk_flags_access
AFTER INSERT OR UPDATE OR DELETE ON public.risk_flags
FOR EACH ROW EXECUTE FUNCTION audit_sensitive_access();

DROP TRIGGER IF EXISTS audit_moderation_logs_access ON public.moderation_logs;
CREATE TRIGGER audit_moderation_logs_access
AFTER INSERT ON public.moderation_logs
FOR EACH ROW EXECUTE FUNCTION audit_sensitive_access();