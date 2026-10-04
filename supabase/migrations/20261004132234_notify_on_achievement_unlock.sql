-- Settings > Notifications > "Milestone Achievements" (user_preferences.
-- email_progress_milestones) had no backend at all — nothing server-side
-- ever observed an achievement unlock, so the toggle did nothing beyond
-- writing the column. Every grant already goes through the single
-- SECURITY DEFINER entry point grant_achievement() (direct inserts are
-- revoked for authenticated/anon), so a trigger on user_achievements
-- catches every unlock regardless of future insert paths.
CREATE OR REPLACE FUNCTION public.notify_achievement_unlock()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_enabled boolean;
  v_name text;
  v_description text;
BEGIN
  -- Default is true (set at column creation) — a missing preferences row
  -- still means "enabled"; only an explicit false opts out.
  SELECT email_progress_milestones INTO v_enabled
  FROM user_preferences
  WHERE user_id = NEW.user_id;

  IF v_enabled IS FALSE THEN
    RETURN NEW;
  END IF;

  SELECT name, description INTO v_name, v_description
  FROM achievements
  WHERE id = NEW.achievement_id;

  INSERT INTO notifications (user_id, kind, title, body, route)
  VALUES (
    NEW.user_id,
    'achievement_unlocked',
    COALESCE(v_name, 'Achievement unlocked'),
    COALESCE(v_description, 'You unlocked a new achievement.'),
    '/profile'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_achievement_unlock ON public.user_achievements;
CREATE TRIGGER trg_notify_achievement_unlock
  AFTER INSERT ON public.user_achievements
  FOR EACH ROW EXECUTE FUNCTION public.notify_achievement_unlock();
