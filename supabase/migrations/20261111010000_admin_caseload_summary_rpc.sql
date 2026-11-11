-- Stage D5: audited admin read path for a therapist's caseload health.
--
-- Today admin has NO RLS/RPC read path to therapist_clients -- the only
-- live SELECT policies are "Therapists can view own clients"
-- (auth.uid() = therapist_user_id) and "Clients can view own therapist
-- connections" (auth.uid() = client_user_id), from
-- 20260803194502_43b3fbb0-0879-47bf-8fc7-8714cc5169a5.sql, never
-- superseded. This migration is purely additive: it does NOT touch those
-- policies, or any policy on check_ins or risk_flags.
--
-- Mirrors the audited-SECURITY-DEFINER-function pattern already used for
-- admin access to sensitive data (admin_view_user_checkins, see
-- 20260120202842_dd341fc9-dcd5-45b9-8f27-dc7ad640b718.sql) and the
-- auth.uid()-pinned-to-caller-param guard added to the therapist batch
-- RPCs (20260915190848_batch_client_summary_rpcs.sql and its hardening
-- follow-up, 20261105100000_fix_client_rpcs_missing_auth_uid_check.sql):
-- every admin call is logged to audit_logs, and the function returns
-- ONLY aggregates -- never raw check-in content, journal/reflection text,
-- or any other free-text clinical detail.
--
-- Returned aggregates:
--   active_client_count   -- therapist_clients rows for this therapist
--                             with status = 'active' (includes external
--                             clients, who have no check-in data)
--   open_risk_flag_count  -- unresolved risk_flags rows belonging to this
--                             therapist's active (non-external) clients
--   quiet_7d_count        -- active, non-external clients with no
--                             therapist-shared check-in in the last 7
--                             days (or never checked in)
--   quiet_14d_count       -- same, but 14+ days quiet
--
-- The 7/14-day quiet thresholds intentionally mirror the 14-day window
-- used by the existing engagement-bucket math in
-- src/components/therapist/engagementUtils.ts (recency score reaches zero
-- at 14+ days since last check-in) and the "disengaged" bucket in
-- src/components/therapist/CaseloadHealth.tsx, so the admin view and the
-- therapist's own self-view cannot disagree about what "disengaged" means
-- -- rather than reinventing separate thresholds here. We deliberately do
-- NOT reproduce the full engagementLevel/moodTrend computation (which
-- would require per-client mood_int history and assignment completion
-- data): this function stays limited to clear-cut aggregate counts, never
-- per-client raw values.
--
-- NOT YET VERIFIED AGAINST A LIVE DATABASE -- consistent with every other
-- migration authored in this sandbox (see 20260915190848's own note).
-- Per AGENTS.md, a migration file here is not applied automatically; it
-- must be run via Lovable's own migration flow before this function
-- exists on the live database.

CREATE OR REPLACE FUNCTION public.admin_get_therapist_caseload_summary(p_therapist_id uuid)
RETURNS TABLE(
  active_client_count integer,
  open_risk_flag_count integer,
  quiet_7d_count integer,
  quiet_14d_count integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verify caller is admin (matches admin_view_user_checkins's guard)
  IF NOT has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Unauthorized: Admin role required';
  END IF;

  -- Log the access to audit_logs (same table/operation/record_id/user_id/
  -- details shape as admin_view_user_checkins)
  INSERT INTO audit_logs (table_name, operation, record_id, user_id, details)
  VALUES (
    'therapist_clients',
    'ADMIN_VIEW_CASELOAD_SUMMARY',
    p_therapist_id,
    auth.uid(),
    jsonb_build_object(
      'target_therapist_id', p_therapist_id,
      'timestamp', now()
    )
  );

  RETURN QUERY
  WITH active_clients AS (
    SELECT tc.client_user_id, tc.external_client_id
    FROM therapist_clients tc
    WHERE tc.therapist_user_id = p_therapist_id
      AND tc.status = 'active'
  ),
  last_checkins AS (
    SELECT ac.client_user_id AS client_id, MAX(ci.created_at) AS last_checkin_at
    FROM active_clients ac
    LEFT JOIN check_ins ci
      ON ci.user_id = ac.client_user_id
      AND ci.is_shared_with_therapist = true
    WHERE ac.client_user_id IS NOT NULL
    GROUP BY ac.client_user_id
  )
  SELECT
    (SELECT count(*)::integer FROM active_clients) AS active_client_count,
    (
      SELECT count(*)::integer
      FROM risk_flags rf
      JOIN active_clients ac ON ac.client_user_id = rf.user_id
      WHERE rf.resolved = false
    ) AS open_risk_flag_count,
    (
      SELECT count(*)::integer
      FROM last_checkins lc
      WHERE lc.last_checkin_at IS NULL OR lc.last_checkin_at < now() - interval '7 days'
    ) AS quiet_7d_count,
    (
      SELECT count(*)::integer
      FROM last_checkins lc
      WHERE lc.last_checkin_at IS NULL OR lc.last_checkin_at < now() - interval '14 days'
    ) AS quiet_14d_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.admin_get_therapist_caseload_summary(uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.admin_get_therapist_caseload_summary(uuid) FROM PUBLIC, anon;

COMMENT ON FUNCTION public.admin_get_therapist_caseload_summary IS
'Audited, admin-only aggregate summary of a therapist''s caseload (active
client count, open risk-flag count, and 7+/14+ day inactivity-bucket
counts). Never returns raw check-in content, journal text, or other
free-text clinical detail. Every call is logged to audit_logs. Does not
grant or alter any RLS policy on therapist_clients, check_ins or
risk_flags.';
