
-- Fix NO ACTION foreign keys that could BLOCK user deletion
ALTER TABLE spiral_sessions DROP CONSTRAINT IF EXISTS spiral_sessions_user_id_fkey;
ALTER TABLE spiral_sessions ADD CONSTRAINT spiral_sessions_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

ALTER TABLE circles DROP CONSTRAINT IF EXISTS circles_moderator_user_id_fkey;
ALTER TABLE circles ADD CONSTRAINT circles_moderator_user_id_fkey 
  FOREIGN KEY (moderator_user_id) REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE moderator_sessions DROP CONSTRAINT IF EXISTS moderator_sessions_approved_by_fkey;
ALTER TABLE moderator_sessions ADD CONSTRAINT moderator_sessions_approved_by_fkey 
  FOREIGN KEY (approved_by) REFERENCES profiles(id) ON DELETE SET NULL;

ALTER TABLE therapist_credentials DROP CONSTRAINT IF EXISTS therapist_credentials_reviewed_by_fkey;
ALTER TABLE therapist_credentials ADD CONSTRAINT therapist_credentials_reviewed_by_fkey 
  FOREIGN KEY (reviewed_by) REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE therapist_applications DROP CONSTRAINT IF EXISTS therapist_applications_reviewed_by_fkey;
ALTER TABLE therapist_applications ADD CONSTRAINT therapist_applications_reviewed_by_fkey 
  FOREIGN KEY (reviewed_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- Create a comprehensive cleanup function that deletes ALL user data
-- Called by edge functions before auth.admin.deleteUser
CREATE OR REPLACE FUNCTION public.cleanup_user_data(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Tables without FK cascade that store user data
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
  DELETE FROM weekly_integration WHERE user_id = target_user_id;
  DELETE FROM weekly_outcome_checkins WHERE user_id = target_user_id;
  DELETE FROM skill_practice_log WHERE user_id = target_user_id;
  DELETE FROM skill_practice_streaks WHERE user_id = target_user_id;
  DELETE FROM spiral_followups WHERE user_id = target_user_id;
  DELETE FROM moderator_track_assignments WHERE moderator_user_id = target_user_id;
  DELETE FROM therapist_subscriptions WHERE therapist_id = target_user_id;
  
  -- Nullify references in moderation_logs (keep logs for safety)
  UPDATE moderation_logs SET reporter_user_id = NULL WHERE reporter_user_id = target_user_id;
  
  -- Clear analytics (SET NULL on user_id already handled by FK, but clean up anonymous data too)
  DELETE FROM analytics_events WHERE user_id = target_user_id;
  
  -- Clean subscription status cache
  DELETE FROM subscription_status WHERE user_id = target_user_id;
  
  -- Clear organization membership (trigger will clear org_id on profile)
  DELETE FROM organization_members WHERE user_id = target_user_id;
  
  -- Audit log: keep but anonymize user_id for compliance
  UPDATE audit_logs SET user_id = NULL WHERE user_id = target_user_id;
END;
$$;
