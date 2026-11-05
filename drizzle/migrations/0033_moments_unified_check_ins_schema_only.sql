-- Schema part of repo migration 20261105010000_moments_unified_check_ins.sql.
-- The historical data backfill in that file is intentionally NOT applied here
-- (the file itself says it has not been dry-run against real data).
ALTER TABLE public.check_ins
  ADD COLUMN IF NOT EXISTS moment_type text,
  ADD COLUMN IF NOT EXISTS trigger_text text,
  ADD COLUMN IF NOT EXISTS trigger_tags text[],
  ADD COLUMN IF NOT EXISTS migration_batch text;

CREATE INDEX IF NOT EXISTS idx_check_ins_moment_type
  ON public.check_ins (user_id, moment_type, created_at DESC)
  WHERE moment_type IS NOT NULL;