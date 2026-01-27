-- Drop the existing insecure view
DROP VIEW IF EXISTS public.circles_public;

-- Recreate the view with security barrier to prevent information leakage
CREATE VIEW public.circles_public WITH (security_barrier = true) AS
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
FROM circles c
WHERE 
    -- User must be authenticated
    auth.uid() IS NOT NULL
    AND (
        -- Admins and moderators can see all circles
        has_role(auth.uid(), 'admin')
        OR has_role(auth.uid(), 'moderator')
        -- Circle moderator can see their assigned circles
        OR c.moderator_user_id = auth.uid()
        -- Assigned therapist moderators can see their circles
        OR is_assigned_circle_moderator(c.id, auth.uid())
        -- Active or waitlisted members can see the circle
        OR EXISTS (
            SELECT 1 FROM circle_members cm
            WHERE cm.circle_id = c.id
            AND cm.user_id = auth.uid()
            AND cm.status IN ('active', 'waitlist', 'observer')
        )
        -- Users with pending invites can see the circle
        OR EXISTS (
            SELECT 1 FROM circle_waitlist_invites cwi
            WHERE cwi.circle_id = c.id
            AND cwi.user_id = auth.uid()
            AND cwi.status = 'pending'
            AND cwi.expires_at > now()
        )
    );

-- Add comment explaining the security model
COMMENT ON VIEW public.circles_public IS 'Secure view of circles that requires authentication and restricts access to members, waitlisted users, staff, or those with valid invites. Meeting links are intentionally excluded.';