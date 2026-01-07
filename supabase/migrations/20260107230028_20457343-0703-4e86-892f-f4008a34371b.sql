-- 1. Fix audit_logs: Remove overly permissive INSERT policy
-- Audit entries are created by SECURITY DEFINER triggers, no direct INSERT needed
DROP POLICY IF EXISTS "System can insert audit logs" ON public.audit_logs;

-- 2. Fix user_roles: Add explicit INSERT restriction to admin-only
CREATE POLICY "Only admins can insert roles"
ON public.user_roles
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- 3. Fix circle_waitlist_invites: Restrict INSERT to admins/moderators only
DROP POLICY IF EXISTS "System can insert valid waitlist invites" ON public.circle_waitlist_invites;

CREATE POLICY "Admins and moderators can insert waitlist invites"
ON public.circle_waitlist_invites
FOR INSERT
WITH CHECK (
  has_role(auth.uid(), 'admin'::app_role) OR 
  has_role(auth.uid(), 'moderator'::app_role)
);