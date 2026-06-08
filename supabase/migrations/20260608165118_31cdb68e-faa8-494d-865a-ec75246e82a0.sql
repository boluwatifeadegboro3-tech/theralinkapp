-- Restrict organization-logos bucket SELECT to org members only
DROP POLICY IF EXISTS "Users can view org logos" ON storage.objects;

CREATE POLICY "Org members can view their org logos"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'organization-logos'
  AND EXISTS (
    SELECT 1 FROM public.organization_members om
    WHERE om.user_id = auth.uid()
      AND om.organization_id = ((storage.foldername(name))[1])::uuid
  )
);