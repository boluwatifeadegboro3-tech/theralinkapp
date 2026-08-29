# Theralink global trust, privacy, safety and security remediation

A staged programme: first an evidence-based audit written to files in the repo, then six implementation phases. Nothing is claimed publicly unless it can be shown in code, configuration or a contract you supply.

## What the audit already shows (verified in this codebase)

- Marketing carries claims that cannot currently be evidenced: "Available worldwide" (two final-CTA components), "Encrypted and stored in the UK", "AES-256 / TLS 1.3", "TLS 1.3 with HSTS preloaded" on Security & Privacy, "never used for AI training" in `public/llms.txt` and landing FAQ.
- Outcome claim "The worst moments get shorter" on the client landing page.
- UK-only crisis details (Samaritans, Shout, 999) are hard-coded across at least eight surfaces: landing page, Find support, Terms, Safeguarding policy, spiral/emergency flow, Crisis coping plan, focus Support path.
- Trust hub still labels a section "GDPR & Compliance".
- No AI consent model exists: no `ai_enabled`, `consent_version` or related fields anywhere in the schema or code.
- 93 edge functions exist, so the AI/consent and authorization sweep is a substantial inventory job.
- The "We noticed" wording comes from `IntelligenceCard.tsx` and `TrackRecommendations.tsx`.
- The only current-danger keyword list lives in `generate-focus-plan`; "Carrying" tags (`profiles.life_experiences`) are not separated from acute-danger signals.

## Deliverables first (no code changes)

Written to `docs/audit/`:

1. `ROUTE_AND_COMPONENT_AUDIT.md` — every route, key component, edge function, table, storage bucket, scheduled job.
2. `CLAIMS_EVIDENCE_MATRIX.md` — each public claim, where it appears, the evidence, a verdict (verified / unverified / contradictory / false) and a replacement line. Covers every claim in your list.
3. `DATA_FLOW_MAP.md` — check-ins, journals, messages, assessments, AI prompts, credentials and uploads, from collection to deletion.
4. `CONTRADICTIONS_AND_RISKS.md` — including the scheduled therapist digest running without client AI consent.
5. `REMEDIATION_PLAN.md` — migrations, files, tests, rollback per phase.
6. `FOUNDER_ACTIONS.md` — contracts, counsel review, DNS, pen test, social handles, mailbox confirmation.

I will mark a claim "verified" only from evidence in this project or documents you provide.

## Phase 1 — Global brand, copy and official identity

- Rewrite public copy to the hero, trust line, privacy, AI and crisis wording you supplied; keep the current calm visual design untouched.
- Move remaining hard-coded public strings into the existing i18n structure (English only for now).
- Strip UK specifics and "Available worldwide" from global marketing; accurate location details stay in the Trust Centre.
- Rename "GDPR & Compliance" to "Privacy & Compliance"; remove the outcome claim.
- New `/official-theralink` page (domain, confirmed addresses, verification warning, "we never ask for passwords or codes by email"), linked from footer and Trust Centre.
- Title/meta update plus Organization and WebSite structured data from verified details only.
- Project-wide grammar, spacing and capitalisation pass.

## Phase 2 — Global crisis support and safety UX

- One `CrisisSupport` component reused on homepage, help, check-ins, journal, Thera, messaging, settings and relevant therapist views.
- Manual country selection with a suggested (never silently applied) default; the confirmed country is stored as a preference, no precise location.
- A small verified resource config (country, emergency guidance, resource, channels, source, verified and review dates); US and UK populated, everything else routed to a founder-approved external directory with a clear "leaving Theralink" notice.
- Safeguarding: client-side detection may only show support content; any stored alert must go through an authenticated edge function behind a `SAFEGUARDING_APPROVED` flag. No AI risk scoring, no promise of monitoring or dispatch, explicit false-negative/false-positive wording.
- Tests for country selection, links, fallbacks, accessibility and alert permissions.

## Phase 3 — Granular AI privacy and consent

- New `ai_preferences` table (all the fields you listed) with owner-only RLS; free-text sharing defaults off.
- Per-feature first-use consent sheet naming data categories, provider and model, with cancel and a link to AI Transparency.
- Every AI call moved behind authenticated edge functions that check identity, relationship, consent and flags server-side; no fallback provider, no prompt or response logging, per-user rate limits.
- Digests: consent plus an active connection required, per-entry sharing respected, private journals and free text excluded unless enabled, generation stops on withdrawal.
- `/ai-activity` metadata-only log (feature, time, categories, model, trigger, therapist-visible yes/no).
- One server-side source of truth for provider and model; AI Transparency rewritten to match runtime exactly.

## Phase 4 — Application security

- Table-by-table RLS inventory and fixes; therapist access scoped to currently connected clients only; disconnection revokes future access; roles stay outside editable profile data.
- pgTAP/RLS tests for cross-user, cross-therapist and post-disconnect access.
- Edge function hardening: server-side auth, role and relationship checks, input validation, rate limiting.
- Auth: TOTP MFA for all accounts, AAL2 required for therapists before viewing client content, enrolment/challenge/recovery flows, leaked-password protection enabled, bot protection, session review. Any claim about device alerts is removed unless the feature exists.
- Storage: private buckets for credentials and uploads, ownership checks, MIME and size limits.
- Logging redaction plus audit events for therapist access, consent changes, exports and admin actions.
- Security headers via `public/_headers`; HSTS only through hosting; no preload claim.
- `/security-reporting` policy page and an RFC 9116 `/.well-known/security.txt` using a confirmed mailbox. Pen-test scope and diagrams prepared, not claimed complete.

## Phase 5 — Global Trust Centre and legal drafts

- Global-first Trust Centre with the nine sections listed, each carrying owner, last verified, next review, change history and contact.
- Regional sections (UK/EEA, US, other) hold regulator-specific detail; global incident wording becomes the "timeframes required by applicable law" version.
- DPA relabelled as UK/EEA; no BAA or HIPAA readiness published.
- Private drafts under `docs/legal-drafts/` for the US and minors items — clearly not published.
- Clinical Evidence separated into peer-reviewed evidence and regional guidance (NICE labelled UK); no implied validation or diagnosis.
- Subprocessor table built from actual runtime data flows and contracts you confirm.

## Phase 6 — QA, accessibility, SEO, release

Unit, integration, e2e and RLS tests; WCAG 2.2 AA pass; security and dependency scans; SEO and structured-data refresh; the full release evidence pack (change log, migrations, test and scan results, remaining risks, post-remediation claims matrix, founder checklist, rollback steps, sign-off list).

## Two immediate items (done in Phase 1)

- Remove the "We noticed" card wording from the dashboard.
- Today's Focus: treat a Carrying tag as a long-term context signal only. Immediate-safety steps are generated only on an explicit current-danger signal — an "I'm not safe right now" flag or clear active-threat language in today's check-in. Otherwise the plan produces grounding, a journalling prompt tied to the tag, or a nudge to reach out. A crisis-support link stays visible in both modes.

## Technical notes

Migrations are additive and reversible (`ai_preferences`, country preference, audit and consent tables); no existing data is dropped. Trust and legal copy lands in reviewable content modules rather than scattered JSX. Nothing publishes until the acceptance checks pass and you sign off the claims matrix.

## What I need from you (blocking parts of Phases 1, 4 and 5)

Official social accounts, confirmation of the `security@theralinkapp.me` mailbox, current subprocessor and AI provider contract terms, actual hosting region, and any evidence for encryption, retention, or verification claims you want to keep.
