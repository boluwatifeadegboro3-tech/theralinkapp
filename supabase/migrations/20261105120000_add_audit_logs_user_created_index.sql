-- Performance audit follow-up (round 2): audit_logs has no index despite
-- being written by every SECURITY DEFINER audit-log insert across the
-- codebase (see audit_sensitive_access() in
-- 20260105154219_5d8489fb-b90f-4bcd-b479-e8c297e878cd.sql, and the direct
-- INSERTs in 20261004220000_fix_broken_audit_logs_inserts.sql) and read by
-- the admin-only "Admins can view audit logs" RLS policy, which filters by
-- user_id and is naturally ordered by recency. Without an index those reads
-- fall back to a full table scan that only gets slower as the table grows
-- from routine writes.
--
-- Note: the table's real timestamp column is accessed_at, not created_at —
-- audit_logs has never had a created_at column (confirmed against its
-- defining migration, every INSERT across the codebase, and the generated
-- src/integrations/supabase/types.ts). The index is built on accessed_at;
-- only its name keeps the originally-requested idx_audit_logs_user_created.
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_created
  ON public.audit_logs (user_id, accessed_at DESC);
