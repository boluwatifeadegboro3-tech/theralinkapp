-- Phase 2: unify the 13 Moment flows onto check_ins
-- (THERALINK_MOMENTS_IMPLEMENTATION_PLAN.md, Sections 1 and 4).
--
-- Additive and reversible only, per the plan's own rule: no existing row in
-- check_ins, user_tool_entries or captured_moments is ever deleted,
-- overwritten destructively, or moved. The old write paths in all 13 flow
-- components are left in place during the dual-write period (plan Section 4,
-- step 7) -- this migration only prepares the new column shape and backfills
-- history into it; removing an old write path is a separate, later change.
--
-- IMPORTANT -- this has NOT been dry-run against real data (plan Section 4,
-- step 5), because this sandbox has no live Postgres connection to run it
-- against. Before applying to any environment with real user data: run this
-- file against a snapshot/staging copy first, then diff per-flow row counts
-- (source table count vs. new check_ins rows with that moment_type) to
-- confirm nothing is lost or duplicated, exactly as the plan specifies.

-- 1) Schema: 3 new nullable columns + a short-lived migration_batch marker
--    used only to scope the rollback below to exactly the rows this
--    migration touches, nothing else.
ALTER TABLE public.check_ins
  ADD COLUMN IF NOT EXISTS moment_type text,
  ADD COLUMN IF NOT EXISTS trigger_text text,
  ADD COLUMN IF NOT EXISTS trigger_tags text[],
  ADD COLUMN IF NOT EXISTS migration_batch text;

CREATE INDEX IF NOT EXISTS idx_check_ins_moment_type
  ON public.check_ins (user_id, moment_type, created_at DESC)
  WHERE moment_type IS NOT NULL;

-- Everything below is idempotency-guarded on migration_batch so re-running
-- this file (e.g. a migration replay) never double-relabels or
-- double-inserts.
DO $$
BEGIN

  -- 2) Relabel in place: Lonely's unsent-letter rows are already in
  --    check_ins but mis-filed as entry_type = 'journal' (plan Section 0,
  --    finding #2 / Section 4 step 2). Narrow and reversible: targets only
  --    rows carrying the 'unsent_letter' tag this flow itself writes.
  IF NOT EXISTS (SELECT 1 FROM public.check_ins WHERE migration_batch = 'phase2_relabel_lonely_v1') THEN
    UPDATE public.check_ins
    SET entry_type = 'moment',
        moment_type = 'lonely',
        migration_batch = 'phase2_relabel_lonely_v1'
    WHERE entry_type = 'journal'
      AND feeling_tags @> ARRAY['unsent_letter']::text[]
      AND moment_type IS NULL;
  END IF;

  -- 2b) Relabel in place: Low already writes a check_ins row (dual-write
  --     with user_tool_entries, added when Low.tsx was built) tagged
  --     'moment_low' but with entry_type left at its default and no
  --     moment_type. This is the *only* relabel/backfill step for Low --
  --     the plan's Section 4 step 3 also lists Low under the
  --     user_tool_entries backfill, but that would double-count it: Low's
  --     user_tool_entries row and its check_ins row come from the same
  --     single Promise.all() write (see src/pages/moments/Low.tsx), not two
  --     independent events, so only one of the two should become the
  --     canonical check_ins row. This migration treats this relabel as
  --     that canonical row and deliberately excludes Low from the
  --     user_tool_entries backfill in step 3 below.
  IF NOT EXISTS (SELECT 1 FROM public.check_ins WHERE migration_batch = 'phase2_relabel_low_v1') THEN
    UPDATE public.check_ins
    SET entry_type = 'moment',
        moment_type = 'low',
        migration_batch = 'phase2_relabel_low_v1'
    WHERE feeling_tags @> ARRAY['moment_low']::text[]
      AND moment_type IS NULL;
  END IF;

  -- 3) Backfill, don't delete, from user_tool_entries (plan Section 4 step
  --    3). Six flows -- Low is deliberately excluded, see 2b above. The
  --    source rows in user_tool_entries are left exactly as they are; this
  --    only adds copies into check_ins. is_shared_with_therapist is carried
  --    over verbatim from the source row rather than reset to either
  --    default, so a copy is never more or less visible to a therapist than
  --    the original entry already was.
  IF NOT EXISTS (SELECT 1 FROM public.check_ins WHERE migration_batch = 'phase2_backfill_user_tool_entries_v1') THEN
    INSERT INTO public.check_ins (
      user_id, entry_type, mode, moment_type, free_text,
      is_shared_with_therapist, created_at, migration_batch
    )
    SELECT
      ute.user_id,
      'moment',
      'moment',
      CASE ute.tool_type
        WHEN 'anger_vent' THEN 'anger'
        WHEN 'anxious_write' THEN 'anxious'
        WHEN 'cant_sleep_write' THEN 'cant_sleep'
        WHEN 'moment_ground_complete' THEN 'ground'
        WHEN 'numb_write' THEN 'numb'
        WHEN 'overthinking_reset' THEN 'overthinking'
      END,
      ute.entry_data ->> 'thought',
      ute.is_shared_with_therapist,
      ute.created_at,
      'phase2_backfill_user_tool_entries_v1'
    FROM public.user_tool_entries ute
    WHERE ute.tool_type IN (
      'anger_vent', 'anxious_write', 'cant_sleep_write',
      'moment_ground_complete', 'numb_write', 'overthinking_reset'
    );
  END IF;

  -- 4) Backfill, don't delete, from captured_moments for Overwhelmed (plan
  --    Section 4 step 4). generate-session-prep still reads captured_moments
  --    directly, so those rows are left in place, untouched.
  IF NOT EXISTS (SELECT 1 FROM public.check_ins WHERE migration_batch = 'phase2_backfill_captured_moments_v1') THEN
    INSERT INTO public.check_ins (
      user_id, entry_type, mode, moment_type, free_text,
      is_shared_with_therapist, created_at, migration_batch
    )
    SELECT
      cm.user_id,
      'moment',
      'moment',
      'overwhelmed',
      cm.text,
      cm.is_shared_with_therapist,
      cm.created_at,
      'phase2_backfill_captured_moments_v1'
    FROM public.captured_moments cm
    WHERE cm.source = 'moment_overwhelmed';
  END IF;

END $$;

-- Rollback, scoped to exactly what this migration touched and nothing else
-- (plan Section 4 step 6) -- run by hand, not part of this migration:
--
--   DELETE FROM public.check_ins
--     WHERE migration_batch IN (
--       'phase2_backfill_user_tool_entries_v1',
--       'phase2_backfill_captured_moments_v1'
--     );
--   UPDATE public.check_ins SET entry_type = 'journal', moment_type = NULL, migration_batch = NULL
--     WHERE migration_batch = 'phase2_relabel_lonely_v1';
--   UPDATE public.check_ins SET moment_type = NULL, migration_batch = NULL
--     WHERE migration_batch = 'phase2_relabel_low_v1';
--   ALTER TABLE public.check_ins
--     DROP COLUMN IF EXISTS moment_type,
--     DROP COLUMN IF EXISTS trigger_text,
--     DROP COLUMN IF EXISTS trigger_tags,
--     DROP COLUMN IF EXISTS migration_batch;
