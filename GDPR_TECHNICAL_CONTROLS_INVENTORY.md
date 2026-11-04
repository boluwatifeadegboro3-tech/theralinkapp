# GDPR / UK DPA 2018 — technical controls inventory

**This is not a legal determination of compliance, and it is not a DPIA.**
It is a factual inventory of technical controls already present in this
codebase, written so a qualified data-protection professional can review
them against UK GDPR / DPA 2018 requirements without first having to
reverse-engineer what exists. No one without that qualification — including
whoever wrote this document — can certify that these controls, individually
or together, satisfy a legal compliance obligation. Treat every line below
as "here is what the code does," never as "this is therefore compliant."

Produced for THERALINK_MASTER_ROADMAP.md priority 18 ("Formal UK GDPR / DPA
2018 compliance determination, DPIA requirement assessment"), which this
document explicitly does not attempt to close — that item stays open until
a qualified professional reviews this inventory and the product itself.

## 1. Lawful basis / consent

- `profiles.ai_consent_updated_at` + `get_ai_consent(user_id)` — a per-user
  consent flag and timestamp specifically for AI-feature usage (Thera chat,
  progress insights, memory extraction), distinct from general account
  creation. (`supabase/migrations/20260829152012_*.sql`)
- Account creation itself implies acceptance of the Privacy Policy and
  Terms (content of that acceptance flow not reviewed here — see §4).

## 2. Access control (confidentiality / integrity, Art. 5(1)(f), 32)

- Row-Level Security is enabled on every user-data table — 152 separate
  `ENABLE ROW LEVEL SECURITY` statements across the migration history.
  Every table holding personal data this session touched directly
  (`check_ins`, `user_tool_entries`, `captured_moments`, `profiles`,
  `client_intake_forms`, `user_memory_facts`, and others) is scoped to the
  owning user by policy, not just by application-level filtering.
  Therapist access to a client's data additionally requires an accepted
  connection (never ambient — confirmed in this session's Phase 1 privacy
  review).
- Privileged operations (role changes, account moderation, cross-user
  reads for therapists/admins) go through `SECURITY DEFINER` Postgres
  functions gated by `has_role(auth.uid(), '<role>')`, not ad hoc queries —
  e.g. `admin_set_user_moderation`, `admin_view_user_checkins`.
- No server-side secret (Stripe, Resend, ElevenLabs, Lovable AI gateway,
  Google/Zoom OAuth client secrets, VAPID private key) is present in any
  client-exposed (`VITE_*`) environment variable — confirmed by checking
  every `Deno.env.get()` call across all ~99 edge functions. The only
  client-exposed values are the Supabase anon/publishable key and the
  public ICO registration number (`VITE_ICO_REGISTRATION_NUMBER`), both
  correctly public rather than secret.

## 3. Accountability / audit trail (Art. 5(2), 30)

- `audit_logs` table (`table_name`, `operation`, `record_id`, `user_id`,
  `accessed_at`, `details`), readable only by admins (RLS policy gated on
  `has_role(auth.uid(), 'admin')`). 31 separate migrations reference it,
  indicating this is an applied, recurring pattern rather than a single
  unused table.
- Specific sensitive actions are independently logged: therapist account
  deletion, client self-deletion (`self-delete-account` edge function),
  and account moderation (ban/suspend/reinstate) each write their own
  audit trail entry at the point of action, not just a generic table
  touch.

## 4. Data subject rights

- **Right to erasure (Art. 17):** `self-delete-account` edge function —
  JWT-verified (not client-trusted user ID), rate-limited, sends a
  pre-deletion notification email, revokes all active sessions globally
  (`auth.admin.signOut(token, 'global')`), runs `cleanup_user_data()`,
  then `auth.admin.deleteUser()`. A parallel flow exists for therapists
  (`TherapistDeleteAccountCard.tsx`). Whether `cleanup_user_data()` reaches
  every table that should be purged, versus retained for a legitimate
  reason (e.g. financial records), was not re-verified table-by-table in
  this pass — that cross-check is a worthwhile follow-up, not assumed
  complete here.
- **Right to data portability / access (Art. 15, 20):** `ClientDataExportCard.tsx`
  and `TherapistDataExportCard.tsx` let a signed-in user generate a PDF of
  their own `profiles`, `check_ins`, `clinical_assessments`,
  `focus_recommendations`, `action_completions`, and `user_tool_entries`
  rows. This is not a complete export of every table touching that user
  (e.g. `user_memory_facts`, messages, circle memberships are not included)
  — flagged honestly rather than overstated.
- **Right to rectification:** standard profile-editing flows exist
  throughout Settings; not independently re-audited here.
- **Right to object / withdraw consent:** the AI-consent flag above can be
  revoked; whether every AI-feature entry point actually re-checks it on
  every call (versus caching a stale consent state) was not re-verified in
  this pass.

## 5. Published policy pages (content not reviewed)

These exist as routed, publicly reachable pages — confirmed present, their
*legal sufficiency and accuracy* is exactly the kind of thing this
document cannot certify:

- `PrivacyPolicy.tsx`
- `DataProcessingAgreement.tsx`
- `DPIA.tsx`
- `SafeguardingPolicy.tsx`
- `AcceptableUsePolicy.tsx`

## 6. Third-party processors (Art. 28)

Full inventory (from THERALINK_MASTER_ROADMAP.md's own third-party audit,
priority 19): Supabase (platform), Lovable AI gateway (AI chat/insights),
Resend (email), Stripe (billing), Web Push/VAPID (notifications),
ElevenLabs (voice), Google OAuth (calendar), Zoom OAuth (video). Whether
each has a signed Data Processing Agreement, and whether any transfers
personal data outside the UK/EEA without an appropriate safeguard (e.g.
Standard Contractual Clauses), is a contractual/legal question this
document cannot answer from source code — it requires checking each
vendor's actual terms and the account-holder's agreements with them.

## 7. Explicitly not covered here

- Whether a DPIA is *required* for this processing (a legal judgment
  about risk to data subjects, not a code fact).
- Breach notification readiness/procedure — not reviewed in this pass.
- Data retention periods and whether they're enforced in practice (some
  tables, e.g. `audit_logs`, have no apparent automatic expiry).
- International transfer safeguards for the vendors in §6.
- Whether consent flows (cookie banners, marketing opt-in, etc.) meet the
  specificity/granularity GDPR requires — not independently audited here.

---

**Next step:** a qualified data-protection professional reviews this
inventory against the product directly (not just this document) and
makes the actual determination. Until then, priority 18 stays open.
