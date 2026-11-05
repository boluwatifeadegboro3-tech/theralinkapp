-- SECURITY FIX (RLS/permissions re-audit, #202): "Therapists can create
-- client invitations" (originally 20260123002644, last redefined
-- 20260803194502) lets ANY authenticated user holding the 'therapist' role
-- INSERT a fresh row into therapist_clients for an arbitrary client_user_id
-- with status set to whatever they like -- including 'active' -- with no
-- check that the named client ever requested, consented to, or even knows
-- about the connection, and no attached intake form.
--
-- Every other therapist-to-client policy in this schema (check_ins,
-- therapist_client_messages, clinical_assessments, therapist_can_view_client(),
-- etc.) trusts "is there a therapist_clients row for this pair with
-- status = 'active'" as its sole gate. A therapist account could therefore
-- self-grant full ambient read/write access to ANY client's check-ins, risk
-- flags, clinical assessments, and messages simply by calling
-- `supabase.from('therapist_clients').insert({ client_user_id: <victim>,
-- status: 'active' })` directly from the client SDK -- completely bypassing
-- the client_requests -> submit_client_request_with_intake -> accept flow
-- that AGENTS.md's standing rule requires ("connection requests are created
-- only via submit_client_request_with_intake and cannot be accepted without
-- an attached intake"). This is the INSERT-side sibling of the
-- client_user_id-redirect bug 20261002000000 already fixed on the UPDATE
-- side (see that migration's own comment, which independently confirms
-- "none of which checks anything beyond 'is there an active therapist_clients
-- row for this pair'").
--
-- Confirmed this is safe to tighten: no frontend file or edge function in
-- this repository ever calls `.from('therapist_clients').insert(...)` --
-- every legitimate row is created by on_client_request_response() (trigger,
-- SECURITY DEFINER, fires only on client_requests.status -> 'accepted',
-- which itself requires the request to have an attached intake form) or by
-- the admin/therapist-invite-token RPCs, none of which rely on this policy.
--
-- Fix: a therapist-initiated INSERT may only ever create a 'pending'
-- invitation row (mirroring the client-side "Clients can request
-- connection to therapists" policy's own status = 'pending' restriction),
-- never 'active'/'paused'/'ended' directly. Activating a connection must go
-- through the intake-gated accept flow. Kept as an INSERT policy (not
-- dropped outright) rather than removed entirely, since removing it would
-- be a bigger behavioural change than this audit can fully verify is safe;
-- narrowing it to a provably-inert-in-practice 'pending' row closes the
-- privilege-escalation path while leaving room for a future therapist-
-- initiated invite UI that a human can confirm against the real schema.

DROP POLICY IF EXISTS "Therapists can create client invitations" ON public.therapist_clients;

CREATE POLICY "Therapists can create client invitations"
  ON public.therapist_clients
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = therapist_user_id
    AND status = 'pending'
    AND (public.has_role(auth.uid(), 'therapist') OR public.has_role(auth.uid(), 'admin'))
  );
