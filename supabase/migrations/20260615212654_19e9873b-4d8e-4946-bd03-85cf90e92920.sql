-- Fix therapist sharing flag bypass on check_ins and check_in_themes
DROP POLICY IF EXISTS "Therapists can view connected client check-ins" ON public.check_ins;
CREATE POLICY "Therapists can view connected client check-ins"
ON public.check_ins
FOR SELECT
USING (
  is_shared_with_therapist = true
  AND public.therapist_can_view_client(auth.uid(), user_id)
);

DROP POLICY IF EXISTS "Therapists view connected client themes" ON public.check_in_themes;
CREATE POLICY "Therapists view connected client themes"
ON public.check_in_themes
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.check_ins c
    WHERE c.id = check_in_themes.check_in_id
      AND c.is_shared_with_therapist = true
      AND public.therapist_can_view_client(auth.uid(), c.user_id)
  )
);

-- Allow users to delete their own memory narrative
DROP POLICY IF EXISTS "Users delete own narrative" ON public.user_memory_narratives;
CREATE POLICY "Users delete own narrative"
ON public.user_memory_narratives
FOR DELETE
USING (user_id = auth.uid());

-- Ensure account deletion removes the narrative
CREATE OR REPLACE FUNCTION public.cleanup_user_data(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  DELETE FROM chat_conversations WHERE user_id = target_user_id;
  DELETE FROM burnout_assessments WHERE user_id = target_user_id;
  DELETE FROM clinical_assessments WHERE user_id = target_user_id;
  DELETE FROM energy_audit_entries WHERE user_id = target_user_id;
  DELETE FROM exposure_ladder_items WHERE user_id = target_user_id;
  DELETE FROM thought_challenges WHERE user_id = target_user_id;
  DELETE FROM circle_session_notes WHERE user_id = target_user_id;
  DELETE FROM circle_waitlist_invites WHERE user_id = target_user_id;
  DELETE FROM message_notifications WHERE user_id = target_user_id;
  DELETE FROM module_feedback WHERE user_id = target_user_id;
  DELETE FROM push_subscriptions WHERE user_id = target_user_id;
  DELETE FROM referral_rewards WHERE user_id = target_user_id;
  DELETE FROM referrals WHERE referrer_id = target_user_id;
  DELETE FROM referrals WHERE referred_id = target_user_id;
  DELETE FROM user_module_bookmarks WHERE user_id = target_user_id;
  DELETE FROM user_preferences WHERE user_id = target_user_id;
  DELETE FROM user_feedback WHERE user_id = target_user_id;
  DELETE FROM user_helpful_actions WHERE user_id = target_user_id;
  DELETE FROM user_tool_entries WHERE user_id = target_user_id;
  DELETE FROM user_track_progress WHERE user_id = target_user_id;
  DELETE FROM user_memory_narratives WHERE user_id = target_user_id;
  DELETE FROM weekly_integration WHERE user_id = target_user_id;
  DELETE FROM weekly_outcome_checkins WHERE user_id = target_user_id;
  DELETE FROM skill_practice_log WHERE user_id = target_user_id;
  DELETE FROM skill_practice_streaks WHERE user_id = target_user_id;
  DELETE FROM spiral_followups WHERE user_id = target_user_id;
  DELETE FROM moderator_track_assignments WHERE moderator_user_id = target_user_id;
  DELETE FROM therapist_subscriptions WHERE therapist_id = target_user_id;
  UPDATE moderation_logs SET reporter_user_id = NULL WHERE reporter_user_id = target_user_id;
  DELETE FROM analytics_events WHERE user_id = target_user_id;
  DELETE FROM subscription_status WHERE user_id = target_user_id;
  DELETE FROM organization_members WHERE user_id = target_user_id;
  UPDATE audit_logs SET user_id = NULL WHERE user_id = target_user_id;
END;
$function$;