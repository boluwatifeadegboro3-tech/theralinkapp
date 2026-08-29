# Data flow map

For each category: collection, storage, sharing, AI processing, logging, export, backup, deletion.

## Check-ins and mood/sleep/energy
Collected in CheckIn / CheckInFlow / Thera Pulse. Stored in `check_ins`, `pulse_responses` with
owner-scoped RLS. Shared with a connected therapist through `get_client_checkins_for_therapist` and
digest functions. Processed by generate-focus-plan, reflect-on-checkin, update-intelligence-profile,
generate-pre-session-digest. Deletion via `cleanup_user_data`. Gap: no AI consent gate today.

## Journals and reflections
Collected in Journal / Reflect. Stored in `reflections`, `user_tool_entries`. Not therapist-visible
by default. Processed by AI reflection and memory extraction functions. Gap: no per-entry sharing
flag and no free-text AI opt-in.

## Messages
`therapist_client_messages`, `chat_messages`. Email notifications reference the existence of a
message only. Must never enter digests (Phase 3 rule).

## Assessments and risk
`clinical_assessments`, `risk_flags`, `safeguarding_alerts`. Therapist-visible through RPCs. Alert
creation must be server-authorised only (Phase 2).

## AI prompts and responses
Sent to the Lovable AI Gateway (Gemini models) from edge functions. Not persisted as raw content in
most paths; derived summaries land in `ai_insights`, `user_memory_facts`,
`user_intelligence_profile`, `focus_recommendations`. Gap: no metadata activity log for users.

## Credentials and uploads
`therapist_credentials` plus storage objects. Private-bucket and ownership verification pending
(Phase 4).

## Logging / analytics
`analytics_events`, `audit_logs`, console logs in edge functions. A redaction pass is pending; no
content should reach analytics or error monitoring.

## Export, backup, deletion
Self-service deletion through delete-user-account / self-delete-account and `cleanup_user_data`.
Retention enforced by enforce-retention. Backup terms are provider-side and unverified.
