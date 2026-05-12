## Goal
Close every codeable item from the 24-gap list. Surface trust signals publicly. Hand back a short list of human-only actions (ICO registration, certifications, pen-test commission).

---

## Phase 1 — Account & access hardening (build)

1. **Enable HIBP leaked-password check** on auth config.
2. **MFA / 2FA for therapist accounts**
   - New `/profile/security` section: "Two-step verification".
   - TOTP enrolment flow (QR + recovery codes) using Supabase Auth MFA factors.
   - **Optional now, required at next login** once a therapist enables it.
   - Banner on therapist dashboard prompting MFA enrolment if `aal < aal2`.
3. **Idle session timeout** — 30 min inactivity → auto sign-out for therapist role; 24 h sliding for clients. Implemented in `AuthedShell` via activity listener.
4. **Active sessions UI** — list current sessions, "sign out other devices" button (calls `supabase.auth.signOut({ scope: 'others' })`).
5. **New-device login email** — DB trigger on `auth.sessions` insert → edge function `send-new-device-alert` sends a branded email when a session originates from a previously-unseen `user_agent + ip-prefix` hash stored in `profiles.known_devices`.

## Phase 2 — Data protection depth (build)

6. **Per-entry sharing toggle** — add `is_shared_with_therapist boolean default false` to `journal_entries`, `reflections`, `check_ins`. Default-private. Therapist-visible RLS predicate amended to `is_shared_with_therapist = true`. UI: lock icon on each entry, toggle to share.
7. **User-facing access audit log**
   - New `data_access_log` table (actor_id, subject_user_id, table_name, row_id, action, occurred_at).
   - SECURITY DEFINER trigger on therapist-side SELECT-via-RPCs that fetch client data.
   - `/profile/access-history` page showing the client a feed: "Dr. X viewed your check-in on…".
8. **Automatic data minimisation / retention**
   - Cron edge function `enforce-retention` runs daily.
   - Soft-delete clients inactive 24 mo (configurable in Privacy Policy).
   - Hard-purge 30 days after soft-delete.
9. **E2E encryption — honest framing**
   - Not implementing true E2E (breaks therapist visibility + AI features).
   - Add a clear paragraph on `/trust` explaining: encrypted at rest + in transit, platform-readable by design for therapist + AI features, sub-processor list provided.

## Phase 3 — Governance & compliance artefacts (build + content)

10. **Publish DPIA** — new `/dpia` route + downloadable PDF. Sections: data inventory, lawful basis, risk register, mitigations. Template drafted; user reviews & signs.
11. **Surface DPO contact** — add "Data Protection contact: info@theralinkapp.me" to Privacy Policy + footer + Trust page.
12. **ICO registration number placeholder** — code adds a `VITE_ICO_REGISTRATION_NUMBER` env var. Shown in footer when set. **User must register at ico.org.uk and paste the number** — flagged as human action.
13. **Public incident response policy** — new `/security/incident-response` page. Covers detection, 72-h GDPR notification, status updates, contact channel.
14. **`/security.txt`** at `public/.well-known/security.txt` with contact, expiry, encryption, policy URL.

## Phase 4 — Public trust signals (build)

15. **`/trust` page** — single, scannable page with:
   - Encryption (AES-256, TLS 1.3)
   - Access control (RLS, separate roles table)
   - UK data residency
   - Right to erasure
   - No AI training
   - Sub-processor list (table: Lovable Cloud, Resend, Stripe, Gemini via Lovable AI)
   - Auth security (MFA, HIBP, session controls)
   - Breach response link
   - DPIA download link
   - "Last reviewed" date (auto from build timestamp)
   - Link to `/security/incident-response` and `/privacy-policy`
16. **Footer trust block** — add "Security" + "Trust" + "DPIA" + ICO number to footer next to the existing legal links.
17. **Landing page strip** — small "Security & Privacy" panel on therapist-view landing linking to `/trust`.
18. **Status page link** — add a `/status` route that pings the Supabase health endpoint client-side and shows green/red. (Lightweight; no third-party.)

## Phase 5 — Operational hygiene (build)

19. **Security headers** — `public/_headers` add: `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, baseline `Content-Security-Policy` allowing Supabase, Resend, Stripe, Gemini.
20. **Rate limiting on auth-adjacent edge functions** — add a small `rate_limit` table + helper to throttle invite-code lookups, password resets, and unsubscribe endpoints (5/min per IP).
21. **Sub-processor register** — `/trust/subprocessors` table-driven page so updates ship in code review.
22. **Backup / restore SLA paragraph** on `/trust` describing daily backups + 7-day PITR (inherited from Cloud).

---

## Human-only actions (cannot be coded — give back to user)

- **ICO registration** as data controller (ico.org.uk).
- **Commission independent penetration test** (e.g. Cure53, NCC Group) — once done, publish redacted summary on `/trust`.
- **SOC 2 / ISO 27001** — decision to pursue; lengthy programme.
- **Bug bounty** — set up via HackerOne/Intigriti if desired; otherwise the `security.txt` covers responsible disclosure.
- **Named DPO** — appoint or document that role sits with the founder.
- **Sign the DPIA** once drafted.

---

## Technical notes

- **DB migrations**: `journal_entries`, `reflections`, `check_ins` get `is_shared_with_therapist`. New tables: `data_access_log`, `known_devices`, `rate_limit`. Backfill: existing rows default to `false` (private) — clients must opt-in to share going forward, with a one-time banner explaining the change.
- **RLS changes**: therapist SELECT policies on shared tables gain `AND is_shared_with_therapist = true`. Verified against existing `useTherapistClientData` hooks.
- **MFA**: uses Supabase Auth MFA. `aal2` enforcement only on therapist routes via guard in `AuthedShell`.
- **Cron**: `enforce-retention` daily 03:00 UTC; `send-new-device-alert` triggered by DB trigger via pg_net.
- **No third-party services added.** Everything fits in current Lovable Cloud + Resend.
- **Memory**: add new memory `security/trust-page-and-mfa-rollout` once shipped; update Core to mention MFA for therapists.

---

## Out of scope (explicit)
- True end-to-end encryption (would break therapist visibility + AI).
- Self-hosted infrastructure.
- HIPAA — TheraLink is UK-focused; GDPR/DPA is the regime.

---

## Order of execution
Ship in this sequence so each PR is independently safe:
1. HIBP toggle + security headers + `security.txt` (lowest risk, immediate trust win).
2. `/trust` page + footer block + sub-processor list + incident-response page.
3. MFA flow + idle timeout + active sessions UI + new-device email.
4. Per-entry sharing toggle + access audit log (schema change — needs migration approval).
5. Retention cron + rate-limit helper.
6. DPIA draft + DPO surface + ICO number placeholder + status page.

Total: ~6 small PRs.
