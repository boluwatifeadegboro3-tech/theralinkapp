-- Create security definer function to check if user is an org admin (bypasses RLS)
CREATE OR REPLACE FUNCTION public.is_org_admin(check_org_id uuid, check_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_members
    WHERE organization_id = check_org_id
    AND user_id = check_user_id
    AND role = 'admin'
  )
$$;

-- Drop the problematic self-referencing policy on organization_members
DROP POLICY IF EXISTS "Org admins can manage own org members" ON public.organization_members;

-- Recreate the policy using the security definer function
CREATE POLICY "Org admins can manage own org members"
ON public.organization_members FOR ALL
USING (public.is_org_admin(organization_id, auth.uid()));

-- Also fix org_invite_codes policy for consistency
DROP POLICY IF EXISTS "Org admins can manage own invite codes" ON public.org_invite_codes;
CREATE POLICY "Org admins can manage own invite codes"
ON public.org_invite_codes FOR ALL
USING (public.is_org_admin(organization_id, auth.uid()));

-- Also fix organization_licenses policy for consistency
DROP POLICY IF EXISTS "Org admins can view own licenses" ON public.organization_licenses;
CREATE POLICY "Org admins can view own licenses"
ON public.organization_licenses FOR SELECT
USING (public.is_org_admin(organization_id, auth.uid()));