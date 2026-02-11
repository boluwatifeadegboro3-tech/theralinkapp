
-- 1. Allow users to delete their own rejected therapist applications (for reapply)
CREATE POLICY "Users can delete own rejected applications"
  ON public.therapist_applications FOR DELETE
  USING (auth.uid() = user_id AND status = 'rejected');

-- 2. Create a public view for therapist credentials (qualifications)
CREATE VIEW public.therapist_credentials_public
WITH (security_barrier = true, security_invoker = true) AS
SELECT 
  therapist_user_id,
  license_type,
  license_state,
  degree,
  institution,
  additional_certifications,
  status
FROM public.therapist_credentials
WHERE status = 'approved';
