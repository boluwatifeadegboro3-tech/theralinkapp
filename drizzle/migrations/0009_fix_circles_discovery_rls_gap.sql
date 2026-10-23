-- circles_public (security_invoker = true) inherits the base circles
-- table's own RLS, and none of its policies (admin/moderator, assigned
-- therapist, active-member-only) let a non-member authenticated user see
-- any row — so "browse and join a circle" returned empty for exactly the
-- audience it's meant to serve. Mirrors the existing
-- get_discoverable_therapists() pattern: a narrow SECURITY DEFINER
-- function exposing only safe columns, rather than widening circles'
-- own RLS (which would also expose meeting_link and moderator_user_id to
-- any direct `.from('circles').select('*')` call, not just this view).
--
-- moderator_user_id and meeting_link are both deliberately excluded:
-- meeting_link is already gated behind the separate
-- get_circle_meeting_link() RPC, and moderator_user_id would expose a
-- therapist's identity to people who aren't members of their circle —
-- the same thing circles_public's own comment says it should exclude,
-- even though that view's column list currently contradicts it.

CREATE OR REPLACE FUNCTION public.get_discoverable_circles()
 RETURNS TABLE(
   id uuid,
   title text,
   topic text,
   description text,
   timezone text,
   schedule_text text,
   max_size integer,
   created_at timestamptz,
   agenda_template_id uuid,
   circle_label text,
   day_of_week integer,
   start_time time
 )
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT
    c.id,
    c.title,
    c.topic,
    c.description,
    c.timezone,
    c.schedule_text,
    c.max_size,
    c.created_at,
    c.agenda_template_id,
    c.circle_label,
    c.day_of_week,
    c.start_time
  FROM public.circles c;
$function$;

GRANT EXECUTE ON FUNCTION public.get_discoverable_circles() TO authenticated;
