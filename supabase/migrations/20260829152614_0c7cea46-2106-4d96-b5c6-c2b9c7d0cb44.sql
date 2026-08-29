DO $$
DECLARE
  r record;
  used text[] := ARRAY[
    'accept_client_invitation','accept_client_therapist_invite','accept_invite_token','account_exists_for_email',
    'admin_set_user_moderation','admin_view_user_checkins','apply_profile_changes','attach_pending_invite_after_signup',
    'cleanup_user_data','decline_client_invitation','delete_email','enqueue_email','flag_client_message_risk',
    'founder_activity_feed','founder_dashboard_data','founder_live_users','founder_platform_analytics','founder_recent_signups',
    'get_circle_meeting_link','get_circle_member_counts','get_client_assessments_for_therapist','get_client_checkins_for_therapist',
    'get_client_checkins_since_last_session','get_client_profile_for_therapist','get_client_risk_flags_for_therapist',
    'get_client_tool_usage_for_therapist','get_connected_therapist_display','get_dashboard_data','get_demographic_aggregates',
    'get_discoverable_therapists','get_marketplace_therapists','get_or_create_invite_token','get_org_license_safe',
    'get_profile_for_moderator','get_requester_display_names','get_therapist_client_count','get_therapist_display_for_client',
    'get_therapist_earnings','get_therapist_ratings_aggregate','get_therapist_reviews_public','get_users_with_strikes',
    'grant_achievement','has_role','has_active_risk_flag','is_active_circle_member','is_assigned_circle_moderator',
    'is_circle_moderator','is_client_billing_locked','is_org_admin','is_verified_therapist','join_organization_via_invite',
    'lookup_client_therapist_invite','lookup_invite_token','lookup_profile_by_email','move_to_dlq','promote_circle_waitlist_member',
    'read_email_batch','record_signup_attribution','redeem_invite_code','respond_to_therapist_invite','rotate_invite_token',
    'seed_demo_client','set_own_discoverability','verify_client_invitation','get_ai_consent','client_messaging_status',
    'check_org_seat_availability','current_user_moderation_state','can_view_profile_email','convert_external_to_internal',
    'dismiss_demo_client','email_queue_dispatch','email_queue_wake'
  ];
BEGIN
  FOR r IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.prosecdef
      AND p.prorettype <> 'trigger'::regtype
      AND NOT (p.proname = ANY(used))
      AND has_function_privilege('authenticated', p.oid, 'execute')
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM anon, authenticated, PUBLIC', r.sig);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', r.sig);
  END LOOP;
END $$;