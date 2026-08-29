# Route and component audit

Status: initial inventory, generated from the repository. Items marked (unverified) still need a
line-by-line review before any public claim depends on them.

## Public / marketing routes
Landing, Index, PreAuthQuestionnaire, BecomeTherapist, TherapistMarketplace, Contact, AppGuide,
GetHelp, FindSupport, Auth, ResetPassword, RoleSelect, NotFound.

## Trust and legal routes
Trust (hub), SecurityPrivacy, SecurityFAQ, AITransparency, ClinicalEvidence, PrivacyPolicy, Terms,
DataProcessingAgreement, DPIA, IncidentResponse, SafeguardingPolicy, AcceptableUsePolicy,
TherapistAgreement, OfficialTheralink (new, Phase 1).

## Authenticated client routes
Dashboard, CheckIn, CheckInFlow, Journal, JournalNewEntry, JournalEntryPage, Reflect, Reflections,
Insights, InsightReflection, Progress, Growth, Timeline, History, Saved, Library, SkillLibrary,
TherapeuticTools, Tracks, Circles, Memory, Support, SupportChat, EveningRitual, EmergencyCalm, Sit,
StabilitySprint, FocusAreas, WellbeingGoal, WellbeingGoalNew, WellbeingAreaDetail,
WellbeingDimensionDetail, MyTherapist, Connections, Invitation(s), JoinTherapist(Invite),
Notifications, NotificationSettingsPage, Profile, Activity, Assessment, moments/*, focus/*, tools/*.

## Therapist routes
Therapist, TherapistClient, TherapistOnboarding, TherapistPending, TherapistProfilePage,
TherapistSignup, TherapistWelcome, TherapistDemoClient(+Experience).

## Admin / operator routes
Admin, AdminModeration, Moderator, Founder, Enterprise, EnterpriseSetup.

## Components with trust or safety impact
Footer, DisclaimerBanner, GetHelpButton, dashboard/IntelligenceCard, dashboard/TrackRecommendations,
dashboard/TheralinkNoticeCard, dashboard/WeeklyDiscoveriesCard, emergency/spiral-v2/*,
tools/safety/CrisisCopingPlan, findSupport/*, landing/editorial/*.

## Edge functions (93)
Grouped by risk:
- AI generation: analyze-conversation, build-support-path, draft-session-note, extract-memory-facts,
  founder-copilot-briefing, generate-ai-insights, generate-daily-plan, generate-daily-reflection,
  generate-focus-insight, generate-focus-plan, generate-pre-session-digest,
  generate-proactive-insights, generate-reflection-prompts, generate-session-prep,
  generate-therapist-summary, generate-todays-focus, generate-weekly-discoveries,
  generate-weekly-recap, overwhelm-next-step, personalize-checkin-next-steps,
  post-checkin-reflection, pulse-next-step, recommend-regulation, reflect-on-checkin, spiral-chat,
  spiral-support, suggest-focus-areas, support-chat, tool-entry-next-step,
  update-intelligence-profile, transcribe-checkin-audio, text-to-speech,
  evaluate-proactive-nudges, thera-pulse-scheduler.
- Messaging / email: 20+ send-* and notify-* functions plus process-email-queue,
  preview-transactional-email, handle-email-suppression, handle-email-unsubscribe.
- Billing: create-checkout, create-*-checkout, customer-portal, check-subscription,
  check-therapist-subscription, enterprise-billing-portal, verify-enterprise-payment.
- Account/data: delete-user-account, self-delete-account, delete-organization, enforce-retention,
  track-activity, track-referral.
- OAuth/integration: oauth-google-*, oauth-zoom-*, sync-video-session-integrations.

## Database
~140 public tables (see the schema listing in the backend). Highest sensitivity: check_ins,
reflections, chat_messages, chat_conversations, therapist_client_messages, therapist_session_notes,
clinical_assessments, risk_flags, safeguarding_alerts, user_memory_facts, user_intelligence_profile,
therapist_credentials, audit_logs.

## Storage buckets
Therapist credential documents, organization logos, profile media. Bucket-by-bucket policy review is
pending (unverified).

## Scheduled jobs
pg_cron schedules include send-wellbeing-reminders-hourly, daily check-in reminders, pre-session
digest hourly, weekly review email, email queue dispatch. A full cron inventory is pending
(unverified).
