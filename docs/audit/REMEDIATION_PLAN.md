# Remediation plan

Phase 1 — Global copy and identity (in progress)
Files: landing editorial components, en/landing.json, Trust.tsx, SecurityPrivacy.tsx,
dashboard/IntelligenceCard.tsx, TrackRecommendations.tsx, new OfficialTheralink.tsx, App.tsx,
Footer.tsx. No migrations. Rollback: revert commits.

Phase 2 — Crisis support
New `src/components/crisis/CrisisSupport.tsx` + `src/config/crisisResources.ts`, country preference
column on `user_preferences` (additive, nullable). Replace hard-coded UK blocks. Safeguarding writes
move behind an authenticated edge function and a SAFEGUARDING_APPROVED flag. Tests for country
selection, links, fallbacks and permissions.

Phase 3 — AI consent
Migration: `ai_preferences` table (owner-only RLS, grants for authenticated + service_role), plus an
`ai_activity` metadata table. Consent sheet component, server-side consent checks in every AI edge
function, one shared model-config module, `/ai-activity` page, AI Transparency rewrite.

Phase 4 — Security
RLS inventory and fixes, pgTAP tests, edge-function auth/validation/rate limits, MFA (TOTP, AAL2 for
therapists), storage policy tightening, log redaction, audit events, security headers in
`public/_headers`, `/security-reporting`, `public/.well-known/security.txt`.

Phase 5 — Trust Centre and legal
Global-first restructure with regional sections, page metadata (owner, verified, review, history),
DPA relabelled UK/EEA, private drafts in `docs/legal-drafts/`, verified subprocessor table, Clinical
Evidence separation.

Phase 6 — QA and release
Unit/integration/e2e/RLS tests, WCAG 2.2 AA pass, security and dependency scans, SEO and structured
data, release evidence pack.

Rollback for every phase: migrations are additive and reversible; copy changes are revertible per
file; feature flags gate safeguarding and AI behaviour changes.

## Status update (Phase 3-6 pass)

- Phase 2 status (reconciled against code, not part of the original Phase 3-6 pass): the `SAFEGUARDING_APPROVED` flag described above was never implemented anywhere in code — it exists only in this plan. `notify_therapist_of_risk_flag()` (`supabase/migrations/20261009010000_escalate_unassigned_risk_flags_to_admin.sql`) already runs unconditionally on every `risk_flags` insert, alerting the client's connected therapist or, absent one, every admin. This has been live, ungated, since it shipped. It is accurately disclosed to users today (Safeguarding Policy; AI Transparency page section 2, "Risk screening is not done by AI"), so there's no user-facing transparency gap — but the clinical-protocol sign-off this phase called for *before* enabling it was never recorded as done, and no flag exists to represent that approval state in code. See `FOUNDER_ACTIONS.md`.
- Phase 3 DONE (code): `user_preferences` AI consent columns + `get_ai_consent()`; settings card in Profile > Privacy & Data; server-side gating via `_shared/ai-consent.ts` in generate-focus-plan, support-chat, spiral-chat, extract-memory-facts, generate-ai-insights, update-intelligence-profile, generate-therapist-summary, generate-pre-session-digest.
- Phase 4 PARTIAL: leaked-password protection + require-current-password enabled; `get_ai_consent` execute revoked from anon/public. Remaining: broad SECURITY DEFINER execute review (106/111 pre-existing findings), storage policy review, external pentest (founder action).
- Phase 5 PARTIAL: data residency, GDPR rights, breach-notification and AI training copy de-UK-ified and made evidence-bounded; AI Transparency page now clarifies risk screening is a deterministic keyword scan, not AI-driven ("Risk screening is not done by AI"), and discloses that a match creates a therapist-visible flag — it does not claim that flagging/alerting itself is off. Remaining: legal counsel review, provider contract evidence.
- Phase 6 PARTIAL: typecheck clean; public routes render with no page errors. Remaining: authenticated end-to-end QA, accessibility audit, staging sign-off.

## Final hardening pass (Phase 4 close-out)

Database linter findings reduced 224 -> 82 via reversible grant-only migrations:
- pgmq wrapper functions pinned to `search_path = public, pgmq, pg_temp`.
- EXECUTE revoked from `anon`/`PUBLIC` on all SECURITY DEFINER functions except a 9-function pre-auth allowlist (account lookup, invite validation, signup attribution, public therapist directory + ratings/reviews).
- EXECUTE revoked from `anon`/`authenticated` on all SECURITY DEFINER trigger functions.
- EXECUTE revoked from `authenticated` on SECURITY DEFINER functions never called by the app or edge functions; `service_role` retained.
- Auth: leaked-password protection (HIBP) on, current password required for password change, anonymous sign-ups off.

Remaining 82 findings are documented as accepted in security memory (app RPC surface with internal auth checks, intentional public directory RPCs, platform-owned extension/function).

Rollback: each migration is grant-only; re-granting EXECUTE restores prior behaviour.
