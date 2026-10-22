-- Demoting a therapist (changing their role away from 'therapist' in the
-- admin Users tab) currently only ever calls admin_set_user_role(), which
-- swaps the user_roles row and nothing else. Three real gaps follow:
--
-- 1. RequireTherapist.tsx (the /therapist route guard) falls back to
--    granting access whenever therapist_applications.status = 'approved',
--    regardless of the current role — a defensive fallback for the normal
--    "role hasn't propagated to this session yet right after approval"
--    race, but it means a demoted user keeps console access indefinitely
--    since nothing ever changes that status.
-- 2. profiles.discoverable stays true, so a demoted therapist keeps
--    appearing in Find a Therapist.
-- 3. Their therapist_clients rows stay 'active'/'pending'/'paused', so
--    clients are left connected to someone who is no longer a therapist,
--    with no signal that anything changed.
--
-- Allow a new 'revoked' status (distinct from 'rejected', which means an
-- initial application was declined, not that an approved one was later
-- taken away) so admins can tell the two apart in the Applications tab.
ALTER TABLE public.therapist_applications DROP CONSTRAINT IF EXISTS therapist_applications_status_check;
ALTER TABLE public.therapist_applications ADD CONSTRAINT therapist_applications_status_check
  CHECK (status IN ('pending', 'approved', 'rejected', 'revoked'));

CREATE OR REPLACE FUNCTION public.admin_demote_therapist(_user_id uuid, _new_role public.app_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;
  IF _new_role = 'therapist'::app_role THEN
    RAISE EXCEPTION 'not_a_demotion';
  END IF;

  -- Role change itself (delete-then-insert, logged) — same as a plain
  -- admin_set_user_role() call for any other role transition.
  PERFORM public.admin_set_user_role(_user_id, _new_role);

  -- Immediately pull them out of Find a Therapist.
  UPDATE public.profiles
     SET discoverable = false
   WHERE id = _user_id
     AND discoverable = true;

  -- Close the RequireTherapist.tsx fallback: a demoted user's application
  -- no longer reads as 'approved', so the next role check for their
  -- session denies console access instead of waving it through.
  UPDATE public.therapist_applications
     SET status = 'revoked',
         reviewed_at = now(),
         reviewed_by = auth.uid()
   WHERE user_id = _user_id
     AND status = 'approved';

  -- End every connection so clients aren't left attached to someone who's
  -- no longer their therapist. Same status a client's own "Disconnect"
  -- action already uses (see src/pages/Connections.tsx), so the rest of
  -- the app's ended-connection handling applies unchanged.
  UPDATE public.therapist_clients
     SET status = 'ended'
   WHERE therapist_user_id = _user_id
     AND status IN ('pending', 'active', 'paused');

  INSERT INTO public.audit_logs (table_name, operation, record_id, user_id, details)
  VALUES ('profiles', 'therapist_demoted', _user_id, auth.uid(), jsonb_build_object('new_role', _new_role));
END;
$$;

REVOKE ALL ON FUNCTION public.admin_demote_therapist(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_demote_therapist(uuid, public.app_role) TO authenticated;
