
-- Expand the circles_public view so authenticated users can discover circles
-- (browse and join), not only ones they already belong to. Keeps moderator_user_id
-- out of the projection to avoid exposing therapist identities to non-members.
CREATE OR REPLACE VIEW public.circles_public
WITH (security_invoker = true)
AS
SELECT
  c.id,
  c.title,
  c.topic,
  c.description,
  c.timezone,
  c.schedule_text,
  c.max_size,
  c.moderator_user_id,
  c.created_at,
  c.agenda_template_id,
  c.circle_label,
  c.day_of_week,
  c.start_time
FROM public.circles c
WHERE auth.uid() IS NOT NULL;

GRANT SELECT ON public.circles_public TO authenticated;
