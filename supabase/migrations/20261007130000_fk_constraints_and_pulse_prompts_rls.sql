-- Three gaps found in a whole-app audit:
--
-- 1) session_charges.client_id had no FK at all (unlike therapist_id right
--    next to it) -- deleting a client account left billing rows dangling
--    forever instead of cascading.
-- 2) therapist_quick_notes.therapist_id and .client_id were both plain
--    uuid NOT NULL with no FK to auth.users, unlike almost every other
--    therapist/client pair table in this app -- same dangling-row risk for
--    private clinical notes.
-- 3) pulse_prompts never got the "therapists can read their connected
--    clients'" policy that its sibling table pulse_responses has, even
--    though they back the same feature (single-step vs multi-step Pulse).
--    Currently latent (nothing queries pulse_prompts from the therapist
--    side yet) but worth closing so it doesn't get missed later.

ALTER TABLE public.session_charges
  ADD CONSTRAINT session_charges_client_id_fkey
  FOREIGN KEY (client_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.therapist_quick_notes
  ADD CONSTRAINT therapist_quick_notes_therapist_id_fkey
  FOREIGN KEY (therapist_id) REFERENCES auth.users(id) ON DELETE CASCADE;

ALTER TABLE public.therapist_quick_notes
  ADD CONSTRAINT therapist_quick_notes_client_id_fkey
  FOREIGN KEY (client_id) REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE POLICY "Therapists read connected clients pulse prompts"
  ON public.pulse_prompts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.therapist_clients tc
      WHERE tc.client_user_id = pulse_prompts.user_id
        AND tc.therapist_user_id = auth.uid()
        AND tc.status = 'active'
    )
  );
