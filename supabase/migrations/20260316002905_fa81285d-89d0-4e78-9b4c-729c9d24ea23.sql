
-- Add attachment_urls column to therapist_applications
ALTER TABLE public.therapist_applications 
ADD COLUMN IF NOT EXISTS attachment_urls text[] DEFAULT '{}';

-- Create therapist-documents storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('therapist-documents', 'therapist-documents', false)
ON CONFLICT (id) DO NOTHING;

-- RLS: therapists can upload their own documents
CREATE POLICY "Therapists can upload their own documents"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'therapist-documents' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- RLS: therapists can view their own documents
CREATE POLICY "Therapists can view their own documents"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'therapist-documents' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- RLS: admins can view all therapist documents
CREATE POLICY "Admins can view all therapist documents"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'therapist-documents' AND
  public.has_role(auth.uid(), 'admin')
);

-- RLS: therapists can delete their own documents
CREATE POLICY "Therapists can delete their own documents"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'therapist-documents' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
