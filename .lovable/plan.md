## Scope

Ship all of the following together as one connected workstream. This continues the Boundaries + Sharing work already shipped (session summaries + dashboard rewrite were deferred and are included here).

---

## 1. Merge "Join as Therapist" + "Discoverability Setup" into one wizard

Today there are two flows:
- `TherapistApplicationForm` (credentials, boundaries, agreement)
- A separate "Discovery profile" step therapists fill out later (which is currently not continuing — the Next button is broken and fields aren't validated).

Rework into a single continuous wizard, in this order:

1. Account & identity
2. Credentials (license type, accreditation body, registration number — *verified privately*)
3. Specialties & focus areas (expanded + customizable, see §2)
4. **Discovery profile** (mandatory + optional fields, see §3)
5. Boundaries (existing)
6. Therapist Agreement (existing required checkbox)

No data is asked twice. On submit, everything writes in one transaction to `therapist_applications` + `profiles` + `therapist_credentials`.

---

## 2. Specialties & areas of expertise — expanded + customizable

- Expand `FOCUS_AREAS` in `src/lib/therapistFocusAreas.ts` with more clinical areas (OCD, bipolar, psychosis support, health anxiety, workplace bullying, migration & displacement, caregiver burnout, infertility, postnatal, sexual health, gambling, disordered eating subtypes, high performers/athletes, first responders, chronic fatigue, etc.).
- Add a "+ Add your own" input that appends free-text specialties to a `custom_specialties` string array (pattern already exists per the "Signup Custom Specialties" memory).
- Same expanded list feeds the public Find a Therapist filter.

---

## 3. Discovery profile — mandatory vs optional

**Mandatory (block Next until filled):**
- Profile photo
- Public display name
- Professional title / modality
- Short bio
- Location
- Session format (Online / In person / Both)
- At least one language
- Accreditation body
- Registration number (stored, marked private, verified by Theralink internally — never shown publicly unless the therapist opts in)
- Currently accepting new clients (Yes/No)

**Optional:**
- Pronouns
- Qualifications
- Years of experience
- Session fee
- Sliding scale available
- Typical availability
- "Show accreditation on public profile" toggle (default off — registration number stays private by default)

Fix the broken Next button: add proper per-step validation with inline errors and a disabled submit until all mandatory fields on the current step are complete.

---

## 4. Application status routing — no more false "Approved" screens

Replace `hasTherapistApplication` truthy checks with a strict status switch. Post-signup and every therapist route load:

```
status === 'pending'   → /therapist-pending  (yellow, "under review")
status === 'approved'  → /therapist          (console)
status === 'rejected'  → /therapist-rejected (red, feedback + reapply)
no application         → /therapist-signup   (Join Therapist Network)
```

- Audit every place that renders "Application Approved / Welcome to the network / Your therapist console is ready / Open Therapist Console" and gate it on `status === 'approved'` only. Remove any success toast that fires on submit.
- **Reapply from scratch:** clicking "Update application & reapply" on the rejected screen creates a *new* `therapist_applications` row and restarts at step 1 with empty state (does not prefill from the rejected record).
- Rejected screen copy exactly as specified, with "View feedback" (shows `rejection_reason`) and "Update application & reapply" buttons, plus the "If you believe this decision was made in error, contact the Theralink team" line where "Theralink team" is a highlighted link (see §7).

---

## 5. Therapist dashboard — Recent Check-ins redesign

Replace the current flat check-in list on the therapist console with:

**Recent Check-ins (collapsed, last 5)**
Each row: Date & time · Mood x/10 · Stress x/10 · Primary tag (human label, see below) · Shared/Private badge.
Footer link: "View all check-ins →".

**Row click** opens a side panel showing: mood, stress, body map, feelings/tags, journal reflection (if shared), AI summary (if enabled), recommended coping tools completed, therapist notes.

**Human-readable tag labels** — add `src/lib/checkin/therapistTagLabels.ts` mapping internal keys → friendly labels with emoji:
- `make_sense` → 🧠 Making sense of my thoughts
- `be_heard` → 💬 Wanting to be heard
- `overwhelmed` → 😰 Feeling overwhelmed
- `relationships` → ❤️ Relationship stress
- `self_worth` → 🌱 Self-worth
- (fill in the rest currently used)

**Trend indicators** above the list:
- 📈 Mood improving (+N this week) / 📉 Stress increasing
- 🔥 Checked in N days in a row
- ⚠️ No check-in for N days

**Privacy rule (hard filter in the query):**
Therapist only sees check-ins where `is_shared_with_therapist = true`. Private entries are never returned by the dashboard query, regardless of therapist boundary settings. Enforced in RLS + in the client query.

---

## 6. Email notifications to therapists

Send transactional email (via existing Resend infra, `info@theralinkapp.me`) to the therapist when:
- A new client sends a **connection request**
- A client sends a **session request**

New edge function triggers (or extend existing notification hook) that call `send-transactional-email` with two new templates: `therapist-new-connection-request.tsx`, `therapist-new-session-request.tsx`.

---

## 7. Support contact — highlighted, mailto everywhere

Anywhere the UI says "contact support / contact the Theralink team / reach out", render it as a highlighted primary-colored link → `mailto:info@theralinkapp.me`. Introduces a shared `<SupportLink />` component so this is consistent across:
- Rejected therapist screen
- Pending screen
- Settings / DangerZone (post-delete)
- Invalid invite screen
- Any "having trouble?" copy

---

## 8. Invalid invite fix + email deliverability

**Bug:** external client invites always show "Invalid Invite".
- Investigate `therapist_invite_tokens` RLS + the accept-invite route. Likely causes: token consumed on first render (double-effect in React strict mode), or `expires_at` off, or lookup filtered by `used_at IS NULL` while a trigger marks it used too early. Fix so the token is only consumed on explicit accept click, not on page load.
- Also route the "Go to home" fallback into the signup flow with the invite token preserved (`/auth?invite=<token>`) so a brand-new user can accept it, instead of a dead-end.

**Promotions tab problem:** update the invite email template to reduce promo signals:
- Plain, transactional subject: "{Therapist} invited you to Theralink"
- Text-first body, minimal images, no marketing buttons stacked
- Set `List-Unsubscribe` + `List-Unsubscribe-Post` headers
- Sender name = the therapist's name (via `Reply-To: therapist_email`), From stays `info@theralinkapp.me`
- Include the recipient's name in the greeting

Full deliverability (SPF/DKIM/DMARC alignment) is already handled by the verified `theralinkapp.me` domain per memory — no infra change.

---

## 9. External-client "Add a Client" modal fixes

- Email becomes **required** for External Client (it's how the client is contacted). Update the form + zod schema.
- Update copy so it's clear the External Client tab creates an offline record that can still be emailed later.

---

## 10. "Add your first client" post-signup modal

- Rework the copy from "They'll need a Theralink account on this email to accept" (implies existing user only) to support both flows: invite by email (new or existing user) OR add as external client.
- Add a small tab / segmented control identical to the main Add-a-Client dialog so it's not artificially restrictive.

---

## 11. Remove "See a sample client / Client Experience"

- Remove the sidebar entry "View sample client" (visible in the uploaded sidebar screenshot).
- Remove `TherapistDemoClient.tsx` and `TherapistDemoClientExperience.tsx` from routing + any dashboard cards/links pointing there. Keep the page files stubbed with a redirect to `/therapist` for one release to avoid 404s from bookmarks.

---

## 12. Sidebar color

The dark forest-green MAIN sidebar in the last uploaded screenshot is too heavy on mobile drawer. Change the mobile drawer + sidebar surface to a light neutral (bg-card / muted-foreground text) with the primary green reserved for the active row indicator only — matching the "Notion + Stripe clinical minimal" system in project memory rather than a fully saturated green panel.

---

## Technical Details

**Data model (single migration):**
- `profiles`: add `custom_specialties text[]`, `professional_title`, `short_bio`, `location`, `session_format` enum (`online|in_person|both`), `languages text[]`, `accepting_new_clients bool`, `pronouns`, `qualifications`, `years_experience int`, `session_fee_min/max`, `sliding_scale bool`, `typical_availability`, `show_accreditation_public bool default false`, `registration_number_verified_at`.
- `therapist_applications`: ensure `status` enum is authoritative; add `superseded_by uuid` so reapply creates a new row without breaking history.
- RLS: `check_ins` therapist-select policy tightened to `is_shared_with_therapist = true` only.

**New / edited files (high-level):**
- Edit: `TherapistApplicationForm.tsx` (merge discovery steps, validation, fix Next), `therapistFocusAreas.ts` (expand list + custom input support), `TherapistPending.tsx` (already good, minor copy), new `TherapistRejected.tsx`, `resolvePostAuthRoute.ts` (status-based routing), therapist dashboard check-in list component, new `RecentCheckInsPanel.tsx` + `CheckInDetailDrawer.tsx`, new `therapistTagLabels.ts`, new `SupportLink.tsx`, invite acceptance page, invite email template, `AddClientDialog.tsx` (external email required), `AddFirstClientModal.tsx` (both flows), sidebar theme.
- New edge functions / templates: `therapist-new-connection-request.tsx`, `therapist-new-session-request.tsx` under `supabase/functions/_shared/transactional-email-templates/`, plus triggers in the existing notification path.
- Remove from routing: `TherapistDemoClient`, `TherapistDemoClientExperience`, sidebar "View sample client".

**Not changing:** billing/pricing, auth provider config, existing boundaries UI, i18n keys stay in sync (all new copy added to en + mirrored placeholders in other locales).

**Rollout:** Existing therapists whose `status = approved` are unaffected. Rejected/pending therapists land on the new status screens on next load.
