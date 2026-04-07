-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Authenticated users can read licenses" ON public.organization_licenses;

-- Add policy: org members can read their own org's license
CREATE POLICY "Org members can read own license"
ON public.organization_licenses
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.organization_members om
    WHERE om.organization_id = organization_licenses.organization_id
    AND om.user_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin')
);