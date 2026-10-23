ALTER TABLE public.therapist_applications ADD COLUMN IF NOT EXISTS availability_windows jsonb NOT NULL DEFAULT '{}'::jsonb;
COMMENT ON COLUMN public.therapist_applications.availability_windows IS 'Applicant-selected availability by day and time slot, saved with the review submission.';
NOTIFY pgrst, 'reload schema';