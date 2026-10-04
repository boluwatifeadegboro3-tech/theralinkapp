-- Lets a client-requested reschedule reference the confirmed session it
-- replaces, so the therapist's request inbox can show "this is a
-- reschedule of your Oct 3 session" instead of an unexplained new request.
ALTER TABLE public.session_requests
  ADD COLUMN IF NOT EXISTS rescheduled_from_id uuid REFERENCES public.session_requests(id) ON DELETE SET NULL;

-- Note: notify_session_request_status() is deliberately NOT extended here
-- to branch on 'cancelled'/'rescheduled'. That trigger reads auth.uid() to
-- tell which party acted, which only works when the UPDATE itself runs
-- under that party's own JWT. session_requests has no client UPDATE RLS
-- policy at all (confirmed: only therapist UPDATE, client INSERT/SELECT
-- policies exist) — so a client-initiated cancel/reschedule can only be
-- written via a service-role client, under which auth.uid() is null. The
-- new cancel-session edge function instead determines the actor explicitly
-- (it already verifies the caller against therapist_clients) and sends
-- both the bell notification and the email itself, for both directions.
