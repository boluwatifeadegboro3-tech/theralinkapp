-- SECURITY FIX (RLS/permissions re-audit, #202): therapist_can_view_client()
-- (public.therapist_can_view_client, originally defined unprefixed in
-- 20260123002644) takes BOTH therapist_uuid and client_uuid as plain
-- caller-supplied parameters rather than deriving the caller's own identity
-- from auth.uid() internally -- the exact SECURITY-DEFINER anti-pattern
-- this audit was asked to hunt for.
--
-- Every real call site in the schema (check_ins, user_track_progress,
-- clinical_assessments, therapist_quick_notes, therapist_client_messages,
-- ai_insights, the adaptive-checkin policy, and the
-- therapist-dismiss-client-insight RPC -- confirmed by grepping every
-- `therapist_can_view_client(` call across supabase/migrations/*.sql)
-- always passes `auth.uid()` as the first argument. But because this is a
-- SECURITY DEFINER function with EXECUTE granted to `authenticated`
-- (20260830081119) and no application code calls it directly as an RPC
-- (confirmed: no `supabase.rpc('therapist_can_view_client'` anywhere in
-- src/** or supabase/functions/**), any signed-in user could currently call
-- `supabase.rpc('therapist_can_view_client', { therapist_uuid: <anyone>,
-- client_uuid: <anyone> })` directly and get back a true/false answer to
-- "does this therapist have an active connection to this client?" for ANY
-- pair of users, not just themselves -- a boolean oracle that discloses
-- who is or isn't in a therapeutic relationship with whom, which is
-- health-adjacent information about two people who are neither the caller.
--
-- Fix: require the caller to actually be the therapist being asked about.
-- This changes nothing for the real call sites above, since every one of
-- them already passes auth.uid() as therapist_uuid; it only removes the
-- ability to ask the question about someone else's therapist relationship.
CREATE OR REPLACE FUNCTION public.therapist_can_view_client(therapist_uuid uuid, client_uuid uuid)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> therapist_uuid THEN
    RETURN FALSE;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.therapist_clients
    WHERE therapist_user_id = therapist_uuid
    AND client_user_id = client_uuid
    AND status = 'active'
  );
END;
$$;

-- Same oracle pattern, same fix, on a second SECURITY DEFINER helper:
-- moderator_can_view_profile(_moderator_id, _profile_id) (originally
-- 20260105154219, last redefined 20260414173416) is likewise granted
-- EXECUTE to `authenticated` (20260830081119), used in every real call site
-- only as `moderator_can_view_profile(auth.uid(), id)` inside RLS policies
-- (profiles, risk_flags -- confirmed via grep across
-- supabase/migrations/*.sql), and never called directly as an RPC from
-- application code (confirmed: no match in src/** or supabase/functions/**
-- besides the generated types file). Without the caller == subject check,
-- any authenticated user could call it directly with an arbitrary
-- _moderator_id/_profile_id pair and learn whether a specific user is an
-- active member of a specific circle moderated by a specific moderator --
-- disclosing support-circle membership, itself sensitive mental-health-
-- adjacent information, for two people who are neither the caller.
CREATE OR REPLACE FUNCTION public.moderator_can_view_profile(_moderator_id uuid, _profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.circles c
    INNER JOIN public.circle_members cm ON cm.circle_id = c.id
    WHERE c.moderator_user_id = _moderator_id
    AND cm.user_id = _profile_id
    AND cm.status = 'active'
    AND _moderator_id = auth.uid()
  )
$$;
