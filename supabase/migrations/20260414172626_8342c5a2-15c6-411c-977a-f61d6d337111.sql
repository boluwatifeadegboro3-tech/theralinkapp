
CREATE POLICY "Therapists can delete own credential documents"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'therapist-credentials'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Therapists can delete own documents"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'therapist-documents'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
