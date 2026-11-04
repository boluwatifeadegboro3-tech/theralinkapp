# Database dependency map

Produced for THERALINK_MASTER_ROADMAP.md priority 20 ("Database integrity
and dependency mapping" — "search the complete repository before
declaring a dependency obsolete"), previously classified **E — scope
decision needed** on the grounds that a full 130+-table map was a large,
separate undertaking. This is that undertaking.

**This document is informational only. Nothing in it was deleted, dropped,
or modified.** Per the standing instruction not to remove existing tables,
records, functions, or write paths until dependencies are fully checked
and verified, every finding below — including the tables flagged as
apparently unused — is a candidate for your review and decision, not an
action taken. Static analysis (what this document is) can show that no
code path currently reads or writes a table; it cannot rule out a reason
you know about that this document doesn't (a planned feature, an external
tool, a deliberate placeholder).

## Method

128 tables exist in `public` schema as of the current migration history (0
have been dropped — every `CREATE TABLE` ever issued is still live). For
each one, this counts:

- **Frontend files** — distinct `src/**/*.{ts,tsx}` files calling
  `.from('<table>')`.
- **Edge-function files** — distinct `supabase/functions/**/*.ts` files
  doing the same.
- **RLS policies** — `CREATE POLICY ... ON public.<table>` statements
  across all migrations.
- **Triggers** — `CREATE TRIGGER ... ON public.<table>` statements.
- **Migrations** — distinct migration files that `CREATE TABLE` or
  `ALTER TABLE` it.

A table can be legitimately read or written without ever showing a
frontend count — many are edge-function-only (background jobs, webhooks)
or trigger-populated (a side table a DB trigger fills in whenever another
table changes, with no `.from()` call anywhere in application code at
all). The ⚠️ marker below means **zero** in *both* the frontend and
edge-function columns — the two places application code can reach a
table directly — which is the actual "nothing in this repository's
runnable code touches this" signal, not either column alone.

## Full table (128)

| Table | Frontend files | Edge-function files | RLS policies | Triggers | Migrations |
|---|---|---|---|---|---|
| `action_completions` | 7 | 1 | 4 | 2 | 2 |
| `admin_settings` | 0 | 2 | 2 | 0 | 1 |
| `agenda_templates` | 2 | 0 | 8 | 0 | 2 |
| `ai_chat_usage` | 1 | 0 | 3 | 1 | 1 |
| `analytics_events` | 3 | 0 | 5 | 0 | 2 |
| `audit_logs` | 1 | 3 | 2 | 0 | 1 |
| `burnout_assessments` | 1 | 0 | 1 | 0 | 1 |
| `captured_moments` | 2 | 1 | 2 | 0 | 1 |
| `chat_conversations` | 2 | 2 | 1 | 0 | 1 |
| `chat_messages` | 1 | 2 | 1 | 1 | 1 |
| `check_in_dimensions` | 3 | 0 | 3 | 1 | 2 |
| `check_in_metadata` ⚠️ | 0 | 0 | 4 | 0 | 2 |
| `check_in_themes` | 2 | 1 | 3 | 0 | 1 |
| `check_ins` | 44 | 23 | 3 | 2 | 20 |
| `circle_members` | 11 | 2 | 15 | 3 | 4 |
| `circle_moderator_assignments` | 2 | 0 | 2 | 0 | 1 |
| `circle_waitlist_invites` | 1 | 0 | 9 | 0 | 1 |
| `circles` | 5 | 3 | 7 | 0 | 3 |
| `client_errors` | 2 | 0 | 4 | 0 | 2 |
| `client_intake_forms` | 3 | 0 | 10 | 2 | 2 |
| `client_invitations` | 6 | 2 | 6 | 1 | 2 |
| `client_milestones` | 1 | 0 | 4 | 0 | 1 |
| `client_requests` | 7 | 2 | 8 | 5 | 2 |
| `client_therapist_invites` | 0 | 1 | 3 | 0 | 1 |
| `clinical_assessments` | 5 | 3 | 5 | 0 | 3 |
| `connection_history` | 1 | 0 | 1 | 0 | 1 |
| `daily_focus` | 0 | 1 | 2 | 0 | 5 |
| `daily_plans` | 0 | 1 | 4 | 1 | 4 |
| `dismissals` | 1 | 0 | 1 | 1 | 1 |
| `early_access_signups` | 1 | 0 | 5 | 0 | 1 |
| `energy_audit_entries` | 1 | 0 | 1 | 0 | 1 |
| `exposure_ladder_items` | 1 | 0 | 1 | 0 | 1 |
| `external_clients` | 1 | 3 | 4 | 0 | 3 |
| `feature_flags` | 2 | 0 | 2 | 0 | 1 |
| `focus_action_library` | 0 | 1 | 2 | 1 | 1 |
| `focus_recommendations` | 3 | 2 | 4 | 1 | 9 |
| `insight_actions` | 1 | 0 | 1 | 1 | 1 |
| `intervention_outcomes` | 1 | 0 | 2 | 0 | 1 |
| `known_devices` ⚠️ | 0 | 0 | 3 | 0 | 1 |
| `legal_acceptances` | 2 | 0 | 2 | 0 | 1 |
| `message_notifications` | 0 | 2 | 4 | 0 | 1 |
| `moderation_logs` | 4 | 0 | 9 | 1 | 2 |
| `moderator_payouts` | 2 | 0 | 2 | 0 | 1 |
| `moderator_sessions` | 2 | 1 | 7 | 0 | 1 |
| `moderator_track_assignments` | 1 | 0 | 2 | 0 | 1 |
| `module_completions` | 11 | 2 | 1 | 0 | 1 |
| `module_feedback` | 1 | 0 | 1 | 0 | 1 |
| `modules` | 5 | 0 | 2 | 0 | 2 |
| `notification_preferences` | 2 | 5 | 3 | 1 | 3 |
| `notifications` | 1 | 10 | 3 | 0 | 2 |
| `organization_departments` | 1 | 0 | 2 | 0 | 1 |
| `outcome_metrics` ⚠️ | 0 | 0 | 1 | 0 | 1 |
| `pattern_reflections` ⚠️ | 0 | 0 | 2 | 0 | 1 |
| `pending_signups` | 0 | 2 | 0 | 0 | 1 |
| `pre_session_digests` ⚠️ | 0 | 0 | 1 | 0 | 1 |
| `profiles` | 50 | 60 | 22 | 5 | 49 |
| `public_session_requests` | 3 | 2 | 6 | 1 | 4 |
| `pulse_prompts` | 2 | 1 | 2 | 0 | 2 |
| `pulse_responses` | 2 | 1 | 2 | 0 | 1 |
| `pulse_settings` | 0 | 1 | 1 | 1 | 1 |
| `rate_limit` | 0 | 1 | 1 | 0 | 2 |
| `referral_rewards` | 1 | 1 | 1 | 0 | 1 |
| `referrals` | 1 | 1 | 3 | 0 | 1 |
| `reflections` | 5 | 5 | 2 | 0 | 3 |
| `resources` | 2 | 0 | 2 | 0 | 1 |
| `retention_log` | 0 | 1 | 1 | 0 | 1 |
| `risk_flags` | 8 | 2 | 9 | 3 | 2 |
| `safeguarding_alerts` | 0 | 2 | 5 | 1 | 1 |
| `session_charges` | 2 | 0 | 2 | 0 | 2 |
| `session_requests` | 4 | 3 | 5 | 9 | 4 |
| `session_slot_proposals` | 3 | 0 | 5 | 2 | 1 |
| `session_summaries` ⚠️ | 0 | 0 | 2 | 1 | 1 |
| `shared_item_views` ⚠️ | 0 | 0 | 3 | 0 | 1 |
| `signup_attributions` | 1 | 0 | 2 | 0 | 1 |
| `skill_confidence_ratings` ⚠️ | 0 | 0 | 1 | 0 | 1 |
| `skill_library` | 5 | 0 | 2 | 0 | 1 |
| `skill_practice_log` | 6 | 1 | 1 | 0 | 1 |
| `skill_practice_streaks` | 1 | 0 | 1 | 0 | 1 |
| `spiral_followups` | 0 | 1 | 1 | 0 | 1 |
| `spiral_sessions` | 6 | 4 | 3 | 0 | 3 |
| `stability_sprint_progress` | 1 | 0 | 1 | 0 | 1 |
| `subscription_status` ⚠️ | 0 | 0 | 2 | 1 | 1 |
| `support_ticket_messages` | 2 | 0 | 4 | 1 | 1 |
| `support_tickets` | 2 | 0 | 4 | 0 | 1 |
| `thera_discoveries` | 0 | 1 | 2 | 0 | 1 |
| `theralink_notices_dismissed` | 2 | 0 | 1 | 0 | 1 |
| `theralink_notices_surfaced` | 2 | 2 | 2 | 0 | 1 |
| `therapist_applications` | 6 | 2 | 8 | 2 | 7 |
| `therapist_availability_slots` | 2 | 0 | 2 | 0 | 1 |
| `therapist_client_messages` | 8 | 1 | 16 | 6 | 5 |
| `therapist_client_video_sessions` | 10 | 4 | 21 | 0 | 3 |
| `therapist_credentials` | 3 | 1 | 8 | 3 | 2 |
| `therapist_invite_tokens` | 0 | 2 | 6 | 0 | 3 |
| `therapist_oauth_connections` | 1 | 3 | 2 | 1 | 1 |
| `therapist_quick_notes` | 1 | 0 | 1 | 1 | 2 |
| `therapist_referrals` ⚠️ | 0 | 0 | 3 | 1 | 1 |
| `therapist_reviews` | 1 | 0 | 7 | 0 | 1 |
| `therapist_session_notes` | 5 | 1 | 1 | 0 | 2 |
| `therapist_subscriptions` | 1 | 4 | 3 | 1 | 2 |
| `therapist_waitlist` | 1 | 0 | 5 | 0 | 1 |
| `thought_challenges` | 2 | 0 | 1 | 0 | 1 |
| `time_saved_events` ⚠️ | 0 | 0 | 2 | 0 | 1 |
| `track_tools` ⚠️ | 0 | 0 | 3 | 0 | 1 |
| `tracks` | 9 | 0 | 3 | 0 | 3 |
| `user_challenge_progress` ⚠️ | 0 | 0 | 1 | 0 | 1 |
| `user_feature_grants` | 2 | 0 | 2 | 0 | 1 |
| `user_feedback` | 3 | 0 | 3 | 0 | 1 |
| `user_helpful_actions` | 1 | 0 | 1 | 0 | 1 |
| `user_intelligence_profile` | 3 | 6 | 2 | 1 | 4 |
| `user_memory_fact_history` | 0 | 2 | 1 | 0 | 1 |
| `user_memory_facts` | 5 | 5 | 3 | 1 | 3 |
| `user_memory_items` ⚠️ | 0 | 0 | 1 | 0 | 1 |
| `user_memory_narratives` | 1 | 0 | 2 | 0 | 1 |
| `user_module_bookmarks` | 2 | 0 | 1 | 0 | 1 |
| `user_preferences` | 6 | 6 | 3 | 1 | 7 |
| `user_roles` | 5 | 11 | 3 | 0 | 1 |
| `user_stripe_customers` | 0 | 1 | 0 | 0 | 1 |
| `user_tool_entries` | 41 | 7 | 1 | 1 | 2 |
| `user_track_progress` | 7 | 2 | 1 | 0 | 1 |
| `week4_reflections` ⚠️ | 0 | 0 | 2 | 0 | 1 |
| `weekly_challenges` ⚠️ | 0 | 0 | 2 | 0 | 1 |
| `weekly_feedback` ⚠️ | 0 | 0 | 1 | 0 | 1 |
| `weekly_integration` ⚠️ | 0 | 0 | 1 | 0 | 1 |
| `weekly_outcome_checkins` ⚠️ | 0 | 0 | 1 | 0 | 1 |
| `weekly_recaps` | 0 | 1 | 3 | 2 | 1 |
| `wellbeing_dimensions` | 2 | 4 | 1 | 1 | 1 |
| `wellbeing_goals` | 1 | 2 | 1 | 2 | 3 |
| `wellbeing_milestones` | 0 | 1 | 1 | 0 | 1 |

## The 19 ⚠️ tables, individually checked

Zero `.from()` reference doesn't automatically mean dead — `check_in_metadata`
below is proof of that. Each of these 19 was additionally checked for
`INSERT INTO` statements inside trigger/function bodies in every migration
(not just whether the table was ever created), since that's the one way a
table could be populated without any application code ever calling
`.from('<table>').insert(...)` directly.

**Active, just not queried from application code (1):**

- **`check_in_metadata`** — populated by a trigger fired on `check_ins`
  writes (confirmed `INSERT INTO public.check_in_metadata` inside that
  trigger's function body), read by `get_demographic_aggregates()`, an
  admin/moderator-gated RPC that buckets counts by region/age/
  therapy-type/track. Genuinely in use — the zero frontend/
  edge-function count is because both the write and the read happen
  entirely inside Postgres.

**Read by a real feature, but nothing ever writes to it (1) — a possible
functionality gap, not dead schema:**

- **`pre_session_digests`** — read by `founder_signup_journeys()`, a
  founder onboarding-funnel RPC that checks whether a therapist ever
  received a first digest. No `INSERT INTO` found anywhere in the
  migration history, any edge function, or any frontend file. If digest
  generation was removed or never built, this check will always read as
  "no digest ever sent" — worth confirming whether that's an accurate
  signal or a quiet gap in the funnel metric.

**Scaffolded (table + RLS + sometimes a trigger or FK), never wired to any
reader or writer in current code (17):**

Grouped by what they look like they were meant for, based on naming and
the shape of their RLS policies/foreign keys:

- *Weekly outcome tracking, as a linked pair* — `weekly_outcome_checkins`
  and `outcome_metrics` (the latter has a `checkin_id` foreign key into
  the former).
- *A "weekly challenge/reflection" program* — `week4_reflections`,
  `weekly_challenges`, `weekly_feedback`, `weekly_integration` (the first
  three of these plus `weekly_challenges` sharing a migration with policy
  names suggesting a cohesive feature built together).
- *Direct-insert client-tracking tables* (RLS grants `authenticated` users
  `INSERT` directly, meaning the intended write path was a client-side
  call that was apparently never added to any component) — `shared_item_views`,
  `therapist_referrals`, `time_saved_events`.
- *Everything else, same pattern* — `known_devices`, `pattern_reflections`
  (its own migration comment describes it as "surfaced background
  insights... you mentioned X 5 times this month," which sounds like an
  earlier design superseded by `progress-insights`' current live
  computation — see AGENTS.md's own rule on that function), `session_summaries`,
  `skill_confidence_ratings`, `subscription_status` (confirmed
  `stripe-webhook/index.ts` does not write to this table — Stripe-driven
  subscription state lives elsewhere; this one is cleaned up defensively
  on account deletion but never populated), `track_tools`,
  `user_challenge_progress`, `user_memory_items`.

None of these 17 were deleted or altered. They're flagged, with the
specific evidence behind each flag, for you to decide — keep as planned
future work, confirm truly abandoned and plan a removal migration later,
or point out a use this static analysis couldn't see.

## What this document doesn't cover

- Views, materialized views, and Postgres functions that aren't triggers
  (a function could reference a table in a way this grep missed if it
  spans an unusual formatting).
- Foreign-key relationships beyond the ones noted above — a full
  referential-integrity graph would be a further pass, not attempted here.
- Whether RLS policies are *correct*, only whether they *exist* — this is
  a dependency map, not a security audit (that's covered elsewhere in
  this session's work, e.g. the Phase 1 privacy review).
