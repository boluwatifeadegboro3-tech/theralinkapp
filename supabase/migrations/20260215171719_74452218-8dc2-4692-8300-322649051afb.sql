
-- 1. Allow authenticated users to read organization licenses (needed for join flow + subscription check)
CREATE POLICY "Authenticated users can read licenses"
ON public.organization_licenses FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);

-- 2. Fix storage policies for logo upload (replace existing problematic policies)
DROP POLICY IF EXISTS "Org admins can upload org logos" ON storage.objects;
DROP POLICY IF EXISTS "Org admins can update own org logos" ON storage.objects;
DROP POLICY IF EXISTS "Org admins can delete own org logos" ON storage.objects;

-- Recreate with is_org_admin() security definer to avoid RLS recursion
CREATE POLICY "Org admins can upload org logos" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'organization-logos'
  AND is_org_admin(
    ((storage.foldername(name))[1])::uuid,
    auth.uid()
  )
);

CREATE POLICY "Org admins can update own org logos" ON storage.objects
FOR UPDATE TO authenticated
USING (
  bucket_id = 'organization-logos'
  AND is_org_admin(
    ((storage.foldername(name))[1])::uuid,
    auth.uid()
  )
);

CREATE POLICY "Org admins can delete own org logos" ON storage.objects
FOR DELETE TO authenticated
USING (
  bucket_id = 'organization-logos'
  AND is_org_admin(
    ((storage.foldername(name))[1])::uuid,
    auth.uid()
  )
);
