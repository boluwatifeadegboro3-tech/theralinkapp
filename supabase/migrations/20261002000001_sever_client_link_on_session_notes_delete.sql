-- Found during a deep bug scan: therapist_session_notes.client_id has no
-- foreign key at all, and cleanup_user_data() (run when a client deletes
-- their account) never touches this table by client_id - so a deleted
-- client's clinical session notes (note_content, key_themes, action_items)
-- silently persist forever, still readable by the therapist, with nothing
-- left to even detect the row is now orphaned.
--
-- These notes are the therapist's own clinical record, authored by them,
-- not purely the client's data - the same situation as moderation_logs
-- .reporter_user_id and audit_logs.user_id further down this same
-- cleanup function, both of which sever the link (SET NULL) rather than
-- deleting the row outright, preserving the record while removing the
-- identifying reference to the deleted account. Mirror that pattern here
-- instead of hard-deleting a clinician's own notes.
ALTER TABLE public.therapist_session_notes ALTER COLUMN client_id DROP NOT NULL;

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
  UPDATE therapist_session_notes SET client_id = NULL WHERE client_id = target_user_id;
END;
$function$;
