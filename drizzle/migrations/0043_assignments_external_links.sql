ALTER TABLE public.therapist_assignments DROP CONSTRAINT therapist_assignments_assignment_type_check;
ALTER TABLE public.therapist_assignments ADD CONSTRAINT therapist_assignments_assignment_type_check CHECK (assignment_type = ANY (ARRAY['track','module','skill','journal_prompt','custom','moment','assessment','library_guide','external_link']));
ALTER TABLE public.therapist_assignments DROP CONSTRAINT therapist_assignments_suggestion_type_check;
ALTER TABLE public.therapist_assignments ADD CONSTRAINT therapist_assignments_suggestion_type_check CHECK (suggestion_type IS NULL OR suggestion_type = ANY (ARRAY['companion','skill','journal_prompt','track','assessment','moment','library_guide','custom','external_link']));
ALTER TABLE public.therapist_assignments ADD COLUMN IF NOT EXISTS resource_url text;
ALTER TABLE public.therapist_assignments ADD CONSTRAINT therapist_assignments_resource_url_check CHECK (resource_url IS NULL OR (resource_url ~* '^https?://[^\s]+$' AND length(resource_url) <= 2000));
COMMENT ON COLUMN public.therapist_assignments.resource_url IS 'Optional outside link (video, article, podcast) the therapist shares with the client.';