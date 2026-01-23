-- Update get_circle_meeting_link to allow assigned therapist moderators
CREATE OR REPLACE FUNCTION public.get_circle_meeting_link(_circle_id uuid)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT 
    CASE 
      WHEN is_active_circle_member(auth.uid(), _circle_id)
        OR is_circle_moderator(_circle_id, auth.uid())
        OR is_assigned_circle_moderator(_circle_id, auth.uid())
        OR has_role(auth.uid(), 'admin')
        OR has_role(auth.uid(), 'moderator')
      THEN (SELECT meeting_link FROM public.circles WHERE id = _circle_id)
      ELSE NULL
    END
$function$;