-- Therapists see a client's activity only from the day they connected.
--
-- Check-ins and saved practices already follow this through their shared
-- flag (20261203090000). Completed steps, programme modules, pulse answers
-- and questionnaires had no such flag, so a connected therapist could read
-- everything from before the connection. AI insights are drawn from the
-- client's own writing, including private entries, so therapists should not
-- read them at all.
--
-- These are RESTRICTIVE policies: they only ever narrow what the existing
-- policies allow, for a therapist reading a connected client's rows. The
-- client's own access, admins and server functions are unchanged.

CREATE OR REPLACE FUNCTION public.therapist_may_see(p_owner uuid, p_at timestamptz)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p_owner = auth.uid() OR NOT EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = auth.uid()
      AND tc.client_user_id = p_owner
      AND (tc.connected_at IS NULL OR p_at IS NULL OR p_at < tc.connected_at)
  );
$$;

CREATE OR REPLACE FUNCTION public.not_their_therapist(p_owner uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p_owner = auth.uid() OR NOT EXISTS (
    SELECT 1 FROM public.therapist_clients tc
    WHERE tc.therapist_user_id = auth.uid() AND tc.client_user_id = p_owner
  );
$$;

REVOKE ALL ON FUNCTION public.therapist_may_see(uuid, timestamptz) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.not_their_therapist(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.therapist_may_see(uuid, timestamptz) TO authenticated;
GRANT EXECUTE ON FUNCTION public.not_their_therapist(uuid) TO authenticated;

DROP POLICY IF EXISTS "Therapists see only from connection onwards" ON public.action_completions;
CREATE POLICY "Therapists see only from connection onwards" ON public.action_completions
  AS RESTRICTIVE FOR SELECT TO authenticated USING (public.therapist_may_see(user_id, completed_at));

DROP POLICY IF EXISTS "Therapists see only from connection onwards" ON public.module_completions;
CREATE POLICY "Therapists see only from connection onwards" ON public.module_completions
  AS RESTRICTIVE FOR SELECT TO authenticated USING (public.therapist_may_see(user_id, completed_at));

DROP POLICY IF EXISTS "Therapists see only from connection onwards" ON public.pulse_responses;
CREATE POLICY "Therapists see only from connection onwards" ON public.pulse_responses
  AS RESTRICTIVE FOR SELECT TO authenticated USING (public.therapist_may_see(user_id, created_at));

DROP POLICY IF EXISTS "Therapists see only from connection onwards" ON public.clinical_assessments;
CREATE POLICY "Therapists see only from connection onwards" ON public.clinical_assessments
  AS RESTRICTIVE FOR SELECT TO authenticated USING (public.therapist_may_see(user_id, created_at));

DROP POLICY IF EXISTS "Therapists do not read AI insights" ON public.ai_insights;
CREATE POLICY "Therapists do not read AI insights" ON public.ai_insights
  AS RESTRICTIVE FOR SELECT TO authenticated USING (public.not_their_therapist(user_id));
