-- Follow-up to the Aug 29 2026 "Final hardening pass" (20260829152541,
-- 20260829152552, 20260829152614): that pass reviewed the then-existing
-- SECURITY DEFINER surface (111 pre-existing linter findings) via two
-- point-in-time sweeps -- one revoking anon/PUBLIC execute from every
-- SECURITY DEFINER function except a 9-function pre-auth allowlist, one
-- revoking anon/authenticated/PUBLIC execute from every SECURITY DEFINER
-- trigger function. Both ran once, against the catalog as it stood that
-- day. Every SECURITY DEFINER function created afterwards starts life with
-- Postgres' default EXECUTE grant to PUBLIC (which anon and authenticated
-- inherit) until a migration explicitly revokes it -- the same gap the
-- hardening pass was closing in the first place, just for newer functions.
-- This migration is grant-only and reversible, same as that pass: re-
-- granting EXECUTE restores prior behaviour.
--
-- Reviewed every SECURITY DEFINER function added to supabase/migrations
-- since 20260829152614 (~60 functions across ~60 migrations). Most already
-- carry an explicit REVOKE/GRANT pair added in the same migration that
-- created them, matching the hardening pass's own convention, and need no
-- further change. The gaps below are the ones that don't:

-- 1) Three non-trigger, client-facing RPCs that never got an explicit
--    REVOKE, so anon/PUBLIC can currently call them directly (each is
--    separately guarded internally, so this tightens the grant surface
--    without changing behaviour for the real, authenticated-only caller):
--
--    - founder_signup_journeys() (20261008120000): internally raises
--      unless auth.uid() has the admin role. Called only from
--      src/components/founder/FounderSignupJourneys.tsx via
--      supabase.rpc('founder_signup_journeys'), as a signed-in founder/
--      admin. No edge function calls it. authenticated is sufficient.
REVOKE ALL ON FUNCTION public.founder_signup_journeys() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.founder_signup_journeys() TO authenticated;

--    - get_discoverable_circles() (20261023000000): circle-browsing RPC.
--      Called from src/pages/Circles.tsx and
--      src/components/tracks/TrackCompletionScreen.tsx, both only once a
--      user is signed in (the Circles.tsx fetch effect depends on `user`
--      and uses `user!.id` alongside this call). No anon call site.
REVOKE ALL ON FUNCTION public.get_discoverable_circles() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_discoverable_circles() TO authenticated;

--    - get_requester_display_names(uuid[]) (originally granted
--      authenticated-only pre-hardening; 20261003052316 added output
--      columns via DROP FUNCTION + CREATE FUNCTION to change the return
--      type, which resets the object's grants to the Postgres default --
--      only the GRANT TO authenticated was reinstated at the time, not a
--      REVOKE). Called only from
--      src/components/therapist/SessionRequestsCard.tsx, by a signed-in
--      therapist viewing their own connection-request inbox.
REVOKE ALL ON FUNCTION public.get_requester_display_names(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_requester_display_names(uuid[]) TO authenticated;

-- 2) SECURITY DEFINER trigger functions created since the hardening pass
--    (11 found: notify_client_of_session_proposal,
--    notify_therapist_of_proposal_response,
--    enforce_therapist_clients_therapist_update, notify_achievement_unlock,
--    handle_user_email_updated, notify_goal_created,
--    notify_waitlist_on_accepting_clients,
--    notify_therapist_of_intake_submission, handle_support_ticket_message,
--    auto_flag_risky_message, unshare_history_on_disconnect) never had any
--    GRANT/REVOKE statement at all, so each still carries the default
--    PUBLIC execute grant. Triggers don't need EXECUTE privilege to fire
--    (they run via the trigger mechanism, not a direct call), so this
--    changes nothing about how any of them work -- including
--    auto_flag_risky_message, which writes risk_flags, and
--    enforce_therapist_clients_therapist_update, which guards
--    therapist_clients identity columns: both keep firing exactly as
--    before. It only removes the ability to invoke one directly via
--    `supabase.rpc(...)`, which would error today anyway (trigger
--    functions reference NEW/OLD, which don't exist outside trigger
--    context) but shouldn't be reachable at all. Re-running this DO block
--    is safe -- it is the exact same sweep as 20260829152552, re-applied
--    to whatever SECURITY DEFINER trigger functions exist now; it is a
--    no-op for any function already revoked.
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.prosecdef
      AND p.prorettype = 'trigger'::regtype
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM anon, authenticated, PUBLIC', r.sig);
  END LOOP;
END $$;

-- Left alone, deliberately (need human judgment, not a static-analysis
-- revoke):
--
-- - get_client_profiles_for_therapist_batch / get_client_checkins_for_therapist_batch /
--   get_client_risk_flags_for_therapist_batch, moderator_resolve_risk_flag,
--   moderator_add_strike, admin_set_user_role, admin_approve_therapist_application,
--   admin_demote_therapist, submit_client_request_with_intake, and every
--   get_client_risk_flags_for_therapist* / therapist_can_view_client /
--   convert_external_to_internal variant: all already carry an explicit,
--   correctly-scoped REVOKE/GRANT pair from the migration that introduced
--   or last touched them (verified function-by-function above). Touching
--   risk_flags, therapist_clients or admin-role checks again here, on top
--   of grants that are already explicit and already correct, would just
--   be a rubber-stamp re-revoke with no evidence behind it.
-- - redeem_invite_code, therapist_has_client_capacity, cleanup_user_data,
--   accept_invite_token, accept_client_invitation, flag_client_message_risk,
--   get_dashboard_data, get_ai_consent, and the other pre-existing
--   functions re-created since 20260829152614 with the same argument
--   signature: grants are preserved across CREATE OR REPLACE on an
--   unchanged signature, so whatever the hardening pass (or a later,
--   already-committed migration) decided for them still holds; this
--   migration doesn't re-decide it.
