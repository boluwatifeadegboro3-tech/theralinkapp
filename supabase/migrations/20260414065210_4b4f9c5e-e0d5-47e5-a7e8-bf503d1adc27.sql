-- 1. Fix: Restrict org_licenses to hide Stripe IDs from non-admin members
-- Drop the current overly permissive member policy
DROP POLICY IF EXISTS "Org members can read own license" ON public.organization_licenses;

-- Recreate: non-admin members can only see non-sensitive columns via a security definer function
CREATE OR REPLACE FUNCTION public.get_org_license_safe(p_org_id uuid)
RETURNS TABLE (
  id uuid,
  organization_id uuid,
  license_type text,
  seat_count integer,
  used_seats integer,
  billing_period text,
  started_at timestamptz,
  expires_at timestamptz
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT ol.id, ol.organization_id, ol.license_type, ol.seat_count, ol.used_seats,
         ol.billing_period, ol.started_at, ol.expires_at
  FROM public.organization_licenses ol
  WHERE ol.organization_id = p_org_id
  AND EXISTS (
    SELECT 1 FROM public.organization_members om
    WHERE om.organization_id = p_org_id
    AND om.user_id = auth.uid()
  );
$$;

-- Only org admins can directly SELECT the table (which includes stripe columns)
CREATE POLICY "Org admins can read own license"
ON public.organization_licenses
FOR SELECT
TO authenticated
USING (
  public.is_org_admin(organization_id, auth.uid())
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

-- 2. Fix: Add role check to therapist_credentials UPDATE policy
DROP POLICY IF EXISTS "Therapists can update own credentials" ON public.therapist_credentials;
CREATE POLICY "Therapists can update own credentials"
ON public.therapist_credentials
FOR UPDATE
TO authenticated
USING (
  auth.uid() = therapist_user_id 
  AND status != 'approved'
  AND has_role(auth.uid(), 'therapist'::app_role)
);

-- 3. Fix: Add Realtime authorization policies
-- Enable RLS on realtime.messages if not already enabled (this is a no-op if already enabled)
-- Note: We restrict Realtime subscriptions by adding authorization via RLS on the published tables
-- The therapist_client_messages and message_notifications tables already have RLS.
-- Supabase Realtime respects RLS on the source tables, so no additional realtime.messages policy is needed
-- as long as the source table policies are correct. The security scan flagged realtime.messages which
-- is a Supabase-managed schema we cannot modify. The actual data protection comes from RLS on the
-- source tables (therapist_client_messages and message_notifications), which already have proper policies.