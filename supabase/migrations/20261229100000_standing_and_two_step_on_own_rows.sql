-- Two rules the screens already apply, now applied by the database too.
--
-- 1. A banned or suspended account cannot read or write check-ins. The app
--    showed its "suspended" screen, but the rows could still be asked for
--    directly. Therapist and admin readers go through their own functions
--    and are not affected.
DROP POLICY IF EXISTS "Account in good standing required" ON public.check_ins;
CREATE POLICY "Account in good standing required"
  ON public.check_ins
  AS RESTRICTIVE
  FOR ALL
  TO authenticated
  USING ((SELECT public.account_in_good_standing()))
  WITH CHECK ((SELECT public.account_in_good_standing()));

-- 2. Someone who turned on two-step verification must finish it before
--    their reminder and notification choices can be changed. Reading stays
--    open so the two-step screen can still appear in the chosen language.
DROP POLICY IF EXISTS "Two-step verification required to add preferences" ON public.user_preferences;
CREATE POLICY "Two-step verification required to add preferences"
  ON public.user_preferences
  AS RESTRICTIVE
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.session_meets_two_step()));

DROP POLICY IF EXISTS "Two-step verification required to change preferences" ON public.user_preferences;
CREATE POLICY "Two-step verification required to change preferences"
  ON public.user_preferences
  AS RESTRICTIVE
  FOR UPDATE
  TO authenticated
  USING ((SELECT public.session_meets_two_step()))
  WITH CHECK ((SELECT public.session_meets_two_step()));

DROP POLICY IF EXISTS "Two-step verification required to remove preferences" ON public.user_preferences;
CREATE POLICY "Two-step verification required to remove preferences"
  ON public.user_preferences
  AS RESTRICTIVE
  FOR DELETE
  TO authenticated
  USING ((SELECT public.session_meets_two_step()));
