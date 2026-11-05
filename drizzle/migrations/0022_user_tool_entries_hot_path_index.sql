-- Phase 8, priority 15 (performance): user_tool_entries had no index beyond
-- its primary key, despite every read being user-scoped and ordered by
-- created_at -- generate-session-prep, useProgressStory, 7 Moment flows, and
-- 23-of-34 Toolkit components all query it this way (eq('user_id', ...)
-- [.eq('tool_type', ...)] .order('created_at', ...)). check_ins already has
-- 4 indexes covering this same access pattern; this table was the one gap
-- the roadmap flagged while this session was already touching it.
--
-- A single btree on (user_id, created_at) serves both ascending and
-- descending .order('created_at') calls (Postgres scans a btree backwards
-- just as efficiently) and narrows every one of the eq('user_id', ...)
-- queries above to that user's rows before any further filtering.
CREATE INDEX IF NOT EXISTS idx_user_tool_entries_user_created
  ON public.user_tool_entries (user_id, created_at);
