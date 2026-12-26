-- A moderator named on a circle must still see it: circles they run, plus ones they logged sessions for.
DROP POLICY IF EXISTS "Moderators can view circles they held sessions for" ON public.circles;
DROP POLICY IF EXISTS "Moderators can view circles they run or held sessions for" ON public.circles;
CREATE POLICY "Moderators can view circles they run or held sessions for" ON public.circles
  FOR SELECT TO authenticated
  USING (
    (moderator_user_id = (SELECT auth.uid()) AND public.is_circle_moderator(id, (SELECT auth.uid())))
    OR ((SELECT public.is_active_moderator((SELECT auth.uid())))
        AND id IN (SELECT ms.circle_id FROM public.moderator_sessions ms WHERE ms.therapist_user_id = (SELECT auth.uid())))
  );
