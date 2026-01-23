-- Create therapist_credentials table for verification workflow
CREATE TABLE public.therapist_credentials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  therapist_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  license_type TEXT NOT NULL,
  license_number TEXT NOT NULL,
  license_state TEXT NOT NULL,
  license_expiry DATE,
  degree TEXT,
  institution TEXT,
  graduation_year INTEGER,
  insurance_provider TEXT,
  additional_certifications TEXT[] DEFAULT '{}',
  document_urls TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'approved', 'rejected')),
  submitted_at TIMESTAMPTZ,
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES public.profiles(id),
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(therapist_user_id)
);

-- Enable RLS
ALTER TABLE public.therapist_credentials ENABLE ROW LEVEL SECURITY;

-- Therapists can view their own credentials
CREATE POLICY "Therapists can view own credentials"
ON public.therapist_credentials
FOR SELECT
TO authenticated
USING (auth.uid() = therapist_user_id);

-- Therapists can insert their own credentials
CREATE POLICY "Therapists can insert own credentials"
ON public.therapist_credentials
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = therapist_user_id AND has_role(auth.uid(), 'therapist'::app_role));

-- Therapists can update their own credentials (only if not approved)
CREATE POLICY "Therapists can update own credentials"
ON public.therapist_credentials
FOR UPDATE
TO authenticated
USING (auth.uid() = therapist_user_id AND status != 'approved');

-- Admins can view all credentials
CREATE POLICY "Admins can view all credentials"
ON public.therapist_credentials
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Admins can update all credentials (for approval/rejection)
CREATE POLICY "Admins can update all credentials"
ON public.therapist_credentials
FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create updated_at trigger
CREATE TRIGGER update_therapist_credentials_updated_at
BEFORE UPDATE ON public.therapist_credentials
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for credential documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('therapist-credentials', 'therapist-credentials', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for therapist-credentials bucket
CREATE POLICY "Therapists can upload own credential documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'therapist-credentials' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Therapists can view own credential documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'therapist-credentials' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Admins can view all credential documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'therapist-credentials' 
  AND has_role(auth.uid(), 'admin'::app_role)
);