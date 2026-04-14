
-- 1. Allow active circle members to view their circle details
CREATE POLICY "Circle members can view their circles"
ON public.circles FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.circle_members cm
    WHERE cm.circle_id = circles.id
    AND cm.user_id = auth.uid()
    AND cm.status = 'active'
  )
);

-- 2. Create security-definer function to validate invite codes without direct table access
CREATE OR REPLACE FUNCTION public.validate_invite_code(p_code text)
RETURNS TABLE (organization_id uuid, uses_remaining integer, expires_at timestamptz)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT oc.organization_id, oc.uses_remaining, oc.expires_at
  FROM public.org_invite_codes oc
  WHERE oc.code = p_code
  AND (oc.uses_remaining IS NULL OR oc.uses_remaining > 0)
  AND (oc.expires_at IS NULL OR oc.expires_at > now());
$$;
