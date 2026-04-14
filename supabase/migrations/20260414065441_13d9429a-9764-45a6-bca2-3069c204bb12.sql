-- Add UPDATE policies for storage buckets
CREATE POLICY "Therapists can update own credential documents"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'therapist-credentials'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Therapists can update their own documents"
ON storage.objects
FOR UPDATE
TO public
USING (
  bucket_id = 'therapist-documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
);