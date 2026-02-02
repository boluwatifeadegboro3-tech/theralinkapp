-- Fix organization-logos storage bucket policies
-- Remove the overly permissive policy and add proper authorization checks

-- Drop the existing insecure policy
DROP POLICY IF EXISTS "Org admins can manage logos" ON storage.objects;

-- Allow org admins to upload logos for their organization (folder must match org id)
CREATE POLICY "Org admins can upload org logos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'organization-logos'
  AND EXISTS (
    SELECT 1 FROM organization_members om
    JOIN organizations o ON o.id = om.organization_id
    WHERE om.user_id = auth.uid()
    AND om.role = 'admin'
    AND (storage.foldername(name))[1] = o.id::text
  )
);

-- Allow org admins to update/delete their org's logos
CREATE POLICY "Org admins can update own org logos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'organization-logos'
  AND EXISTS (
    SELECT 1 FROM organization_members om
    JOIN organizations o ON o.id = om.organization_id
    WHERE om.user_id = auth.uid()
    AND om.role = 'admin'
    AND (storage.foldername(name))[1] = o.id::text
  )
);

CREATE POLICY "Org admins can delete own org logos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'organization-logos'
  AND EXISTS (
    SELECT 1 FROM organization_members om
    JOIN organizations o ON o.id = om.organization_id
    WHERE om.user_id = auth.uid()
    AND om.role = 'admin'
    AND (storage.foldername(name))[1] = o.id::text
  )
);

-- Allow all authenticated users to view org logos (public bucket for display)
CREATE POLICY "Users can view org logos"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'organization-logos');