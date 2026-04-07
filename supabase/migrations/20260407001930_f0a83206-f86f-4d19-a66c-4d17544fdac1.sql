-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Authenticated users can read invite codes" ON public.org_invite_codes;

-- Create a restrictive policy: only org admins can read their org's invite codes
CREATE POLICY "Org admins can read their own invite codes"
ON public.org_invite_codes
FOR SELECT
USING (
  public.is_org_admin(organization_id, auth.uid())
);