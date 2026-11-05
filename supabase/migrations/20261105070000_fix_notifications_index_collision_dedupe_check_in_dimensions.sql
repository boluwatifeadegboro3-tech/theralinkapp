-- Phase 8 (performance audit, task #197): two index-definition bugs found
-- by reading the full migration history rather than just the latest state.
--
-- 1) idx_notifications_user_unread was created twice under the SAME name
--    with DIFFERENT definitions, both guarded by IF NOT EXISTS:
--      20260520050817_...sql:  (user_id) WHERE read_at IS NULL AND dismissed_at IS NULL
--      20260722041625_...sql:  (user_id, read_at) WHERE read_at IS NULL
--    Postgres index names are unique per schema, so the second CREATE INDEX
--    IF NOT EXISTS silently did nothing against any database where the
--    first had already run -- the live index has stayed the first,
--    narrower one ever since, regardless of what the second migration's
--    author intended. Replacing it under a new name makes the wider,
--    later-intended definition actually take effect, and drops the
--    original so there's one index here, not a stale one plus a dead
--    no-op migration.
DROP INDEX IF EXISTS public.idx_notifications_user_unread;

CREATE INDEX IF NOT EXISTS idx_notifications_user_unread_v2
  ON public.notifications (user_id, read_at)
  WHERE read_at IS NULL;

-- 2) check_in_dimensions got two genuinely duplicate index PAIRS from two
--    migrations 40 minutes apart, each defining the same columns under a
--    different name (no collision to mask it this time -- both pairs are
--    live, just redundant):
--      20260912063559_...sql: idx_check_in_dimensions_checkin (check_in_id)
--                              idx_check_in_dimensions_user_category_time (user_id, category, created_at DESC)
--      20260912100659_...sql: check_in_dimensions_checkin_idx (check_in_id)
--                              check_in_dimensions_user_category_idx (user_id, category, created_at DESC)
--    Four indexes doing the work of two -- pure write-overhead bloat on
--    every insert/update to this table, no read benefit. Keeping the
--    earlier-named pair (nothing else references these names) and
--    dropping the later duplicates.
DROP INDEX IF EXISTS public.check_in_dimensions_checkin_idx;
DROP INDEX IF EXISTS public.check_in_dimensions_user_category_idx;
