-- therapist_applications had no UPDATE policy letting a user touch their own
-- still-pending row. The only non-admin UPDATE policy ("Users can resubmit
-- own rejected applications") only matches status = 'rejected'. Resubmitting
-- the onboarding wizard while already pending (e.g. idly reopening it)
-- upserts the same row with status still 'pending' — that write was silently
-- dropped by RLS, while the same handleSubmit call's unconditional profiles
-- update still succeeded, leaving the two tables out of sync with no error
-- surfaced to the applicant.
--
-- Deliberately not extended to status = 'approved': that path should stay
-- blocked at the database level too, not just by the client-side route
-- guard added alongside this migration.
CREATE POLICY "Users can update own pending applications"
ON public.therapist_applications
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id AND status = 'pending')
WITH CHECK (auth.uid() = user_id AND status = 'pending');
