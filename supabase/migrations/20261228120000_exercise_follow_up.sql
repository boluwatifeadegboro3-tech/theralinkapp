-- "How did it go?" after an exercise people carry into real life.
--
-- An exercise saves the time it promised to ask at (follow_up_at). Every five
-- minutes this sends one notification for each plan whose time has come, and
-- marks it so it is never sent twice. The push and email sweeps deliver it.
-- It says nothing about what the person wrote. Finished or removed plans are
-- skipped, and it never looks back more than two days, so a paused timer
-- does not send old news. It runs inside the database, so it needs no token.
ALTER TABLE public.user_tool_entries
  ADD COLUMN IF NOT EXISTS follow_up_at timestamptz,
  ADD COLUMN IF NOT EXISTS follow_up_sent_at timestamptz;

CREATE INDEX IF NOT EXISTS user_tool_entries_follow_up_idx
  ON public.user_tool_entries (follow_up_at)
  WHERE follow_up_at IS NOT NULL AND follow_up_sent_at IS NULL;

CREATE OR REPLACE FUNCTION public.notify_exercise_follow_ups()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
  v_count integer := 0;
BEGIN
  FOR r IN
    SELECT e.id, e.user_id,
      CASE
        WHEN e.tool_type = 'practice_plan' AND (e.entry_data->>'skill_id') ~ '^[0-9a-f-]{36}$'
          THEN '/toolkit?view=skills&openSkill=' || (e.entry_data->>'skill_id')
        WHEN e.tool_type = 'sleep_change' THEN '/toolkit?tool=sleep-diary'
        WHEN e.tool_type ~ '^[a-z0-9_]{1,80}$'
          THEN '/toolkit?tool=' || replace(regexp_replace(e.tool_type, '^lib_', ''), '_', '-')
        ELSE '/toolkit'
      END AS route
    FROM user_tool_entries e
    WHERE e.follow_up_sent_at IS NULL
      AND e.follow_up_at <= now()
      AND e.follow_up_at > now() - interval '2 days'
      AND e.completed_at IS NULL
      AND e.dismissed_at IS NULL
    ORDER BY e.follow_up_at
    LIMIT 500
    FOR UPDATE OF e SKIP LOCKED
  LOOP
    PERFORM public._create_notification(
      r.user_id, 'exercise_follow_up', 'How did it go?',
      'Tell us what happened, and see what to try next.',
      r.route, jsonb_build_object('entry_id', r.id)
    );
    UPDATE user_tool_entries SET follow_up_sent_at = now() WHERE id = r.id;
    v_count := v_count + 1;
  END LOOP;
  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.notify_exercise_follow_ups() FROM PUBLIC, anon, authenticated;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.unschedule('exercise-follow-up-every-5-min')
    WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'exercise-follow-up-every-5-min');
    PERFORM cron.schedule('exercise-follow-up-every-5-min', '*/5 * * * *', 'SELECT public.notify_exercise_follow_ups();');
  END IF;
END $$;

-- Should show 3: the two new columns and the timer.
SELECT (SELECT count(*) FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'user_tool_entries'
          AND column_name IN ('follow_up_at', 'follow_up_sent_at'))
     + (SELECT count(*) FROM cron.job WHERE jobname = 'exercise-follow-up-every-5-min') AS should_be_3;
