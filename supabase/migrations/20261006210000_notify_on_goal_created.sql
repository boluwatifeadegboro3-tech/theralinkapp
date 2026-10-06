-- When a client sets a wellbeing focus, let them know by email with a direct
-- link back into it — mirrors notify_achievement_unlock()'s shape. No DB-level
-- preference gate needed: 'goal_created' isn't in send-notification-emails'
-- DEDICATED set, so it already falls through to the generic app-notification
-- template, gated only by the existing email_all_notifications master toggle.
CREATE OR REPLACE FUNCTION public.notify_goal_created()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO notifications (user_id, kind, title, body, route)
  VALUES (
    NEW.user_id,
    'goal_created',
    'Your focus is set',
    'You set out to: "' || NEW.statement || '". Come back anytime to see your steps and track how it''s going.',
    '/focus/goal'
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_goal_created ON public.wellbeing_goals;
CREATE TRIGGER trg_notify_goal_created
  AFTER INSERT ON public.wellbeing_goals
  FOR EACH ROW EXECUTE FUNCTION public.notify_goal_created();
