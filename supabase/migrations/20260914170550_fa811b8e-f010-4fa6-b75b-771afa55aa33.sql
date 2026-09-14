-- 1. check_in_metadata: owner-scoped UPDATE/DELETE
CREATE POLICY "Users can update metadata for own check-ins"
ON public.check_in_metadata
FOR UPDATE
TO authenticated
USING (EXISTS (SELECT 1 FROM public.check_ins c WHERE c.id = check_in_metadata.checkin_id AND c.user_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM public.check_ins c WHERE c.id = check_in_metadata.checkin_id AND c.user_id = auth.uid()));

CREATE POLICY "Users can delete metadata for own check-ins"
ON public.check_in_metadata
FOR DELETE
TO authenticated
USING (EXISTS (SELECT 1 FROM public.check_ins c WHERE c.id = check_in_metadata.checkin_id AND c.user_id = auth.uid()));

-- 2. circle_members: scope policies to authenticated, block self status escalation
DROP POLICY IF EXISTS "Users can join circles" ON public.circle_members;
CREATE POLICY "Users can join circles"
ON public.circle_members
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND (
    status = 'waitlist'::circle_member_status
    OR has_role(auth.uid(), 'admin'::app_role)
    OR has_role(auth.uid(), 'moderator'::app_role)
  )
);

DROP POLICY IF EXISTS "Users can leave circles" ON public.circle_members;
CREATE POLICY "Users can leave circles"
ON public.circle_members
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view circle members" ON public.circle_members;
CREATE POLICY "Users can view circle members"
ON public.circle_members
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
  OR user_is_active_member_of_circle(auth.uid(), circle_id)
  OR has_role(auth.uid(), 'admin'::app_role)
  OR has_role(auth.uid(), 'moderator'::app_role)
);

DROP POLICY IF EXISTS "Assigned therapists can view circle members" ON public.circle_members;
CREATE POLICY "Assigned therapists can view circle members"
ON public.circle_members
FOR SELECT
TO authenticated
USING (is_assigned_circle_moderator(circle_id, auth.uid()));

DROP POLICY IF EXISTS "Admins can manage circle members" ON public.circle_members;
CREATE POLICY "Admins can manage circle members"
ON public.circle_members
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Defense in depth: a member may never change their own membership status
CREATE OR REPLACE FUNCTION public.prevent_circle_member_self_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status
     AND auth.uid() = OLD.user_id
     AND NOT has_role(auth.uid(), 'admin'::app_role)
     AND NOT is_assigned_circle_moderator(OLD.circle_id, auth.uid())
  THEN
    RAISE EXCEPTION 'Members cannot change their own circle membership status';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS circle_members_block_self_status_change ON public.circle_members;
CREATE TRIGGER circle_members_block_self_status_change
BEFORE UPDATE ON public.circle_members
FOR EACH ROW EXECUTE FUNCTION public.prevent_circle_member_self_status_change();

-- 3. Remove anonymous access to all three tables
REVOKE ALL ON public.check_in_metadata FROM anon;
REVOKE ALL ON public.circle_members FROM anon;
REVOKE ALL ON public.user_intelligence_profile FROM anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.check_in_metadata TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.circle_members TO authenticated;
GRANT SELECT ON public.user_intelligence_profile TO authenticated;
GRANT ALL ON public.check_in_metadata TO service_role;
GRANT ALL ON public.circle_members TO service_role;
GRANT ALL ON public.user_intelligence_profile TO service_role;

ALTER TABLE public.check_in_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.circle_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_intelligence_profile ENABLE ROW LEVEL SECURITY;