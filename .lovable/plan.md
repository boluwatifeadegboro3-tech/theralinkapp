## Scope

Six coordinated changes across the therapist experience. Kept concise — full field lists from your brief carry over verbatim.

---

### 1. AI Session Prep — faster load + working "Save to Note" + SOAP drafting

**Speed**
- Switch model in `generate-session-prep` from `gpt-5.5` → `openai/gpt-5-mini` with `service_tier: "priority"` (fast mode).
- Stream the response (`streamText`) and render incrementally instead of blocking on full completion.
- Cache last generated prep per client (7-day TTL in `pre_session_digests`) so re-opening is instant; add a "Regenerate" button.
- Prefetch prep in background when therapist opens client Overview tab.

**Save to Note (currently broken)**
- Wire the "Save to Note" button in `SessionPrepPreview`/prep view to create a `therapist_session_notes` row with prep content prefilled into the Subjective/Objective fields, then navigate to the new note.
- Show inline confirmation toast + link to the created note.

**SOAP drafting**
- Add "Draft in SOAP format" option in `New Session Notes` (image 3). Calls a new/extended edge function that returns `{ subjective, objective, assessment, plan }` (structured output via `Output.object` + zod).
- Auto-fills the four SOAP fields; therapist edits and saves.

---

### 2. Admin application review — Approve/Reject buttons + Tuddle card fix (image 5)

- Fix the visible truncation of the approve badge on the right edge (overflow issue on the applications list card).
- Make Approve/Reject buttons prominent and always visible on the card (not only inside View Details): primary green Approve, outline destructive Reject, with confirmation dialog for Reject requiring a reason.
- Restore proper spacing so "Therapist Applications" header isn't clipped behind sticky top bar.

---

### 3. Invitation "signed-in as wrong email" screen (image 7)

- Replace the black circle avatar with the therapist's actual headshot (fallback to initials on branded background).
- Add clear primary CTA "Sign out & accept invitation" (one-click: signs out, preserves invite token, redirects back to invite URL after re-auth).
- Keep "Go to home" as secondary.
- Ensure the invite token survives sign-out via URL param (already the invite URL) so no manual re-click needed.

---

### 4. Therapist onboarding — expand to full professional profile (keep existing flow & design)

Extend `TherapistSignup.tsx` wizard with additional steps. Keep current animations, step transitions, premium visual identity. Each required field gets a small "Why we ask" helper caption.

**New required steps added (compulsory to submit):**
- Identity & Verification: full name, professional title, headshot upload, email, registration/licence number, licensing body, government ID upload
- Professional Info: years experience, years licensed, modalities, specialties, bio (150+ chars), who you work best with, min/max client age, therapy types (individual/couples/family/group)
- Practice: session formats (video/audio/in-person), country, timezone, availability summary
- Pricing: hourly rate

**Optional step (skippable, single screen with collapsible groups):**
- Professional: intro video, education, additional certifications, memberships, awards, publications
- Practice: sliding scale, insurance, website, office address, cancellation policy, session length, evening/weekend availability, accessibility
- Personal: languages, pronouns, welcome message, first-session expectations, treatment philosophy, calendar prefs, social links, banner image, avg response time, free consultation, LGBTQ+ affirming, faith-based, cultural/multilingual expertise

**Submit gate:** disabled until every compulsory field is filled; inline validation with jump-to-field.

**Database:** migration to add missing columns to `profiles` and `therapist_applications` (min/max client age, therapy types, years licensed, licensing body, gov ID URL, intro video, education, memberships, awards, publications, sliding scale, insurance, office address, cancellation policy, session length, evening/weekend availability, accessibility, pronouns, welcome message, first-session expectations, treatment philosophy, calendar prefs, social links, banner URL, response time, free consultation, LGBTQ+ affirming, faith-based, cultural expertise). Storage buckets for headshot / gov ID / banner / intro video.

---

### 5. Therapist Profile section (post-onboarding editing) + Verification flow

- New **Profile** page (or expanded tab in Settings) with 5 collapsible sections exactly as specified: Professional / Practice / About My Practice / Media / Verification.
- Every onboarding field editable here.
- **Verification-gated fields** (registration number, licensing body, government ID, professional title, headshot): edits save to a `*_pending` column, mark status = `pending_verification`, keep approved value publicly visible until admin approves. Notification sent on approval; public profile then swaps.
- Non-sensitive fields update immediately.
- Migration: add `_pending` columns + `verification_status` per field, admin review queue extended to show pending edits alongside new applications.

**Remove Profile Completeness card** from:
- `TherapistAdminView` (console)
- Settings (`ProfileCompletenessCard.tsx` — delete import & usage)

---

### 6. Client Overview (replaces "Recent Check-ins" on therapist client page)

Replace the current recent check-ins list with a `ClientOverview` component showing:
- Current emotional state, what client is carrying
- Trends: mood / stress / anxiety / sleep (sparklines)
- Emotional themes, reflection summary, journal summary
- Behavioural patterns, coping tools used, assignment completion
- Significant emotional changes, risk indicators, protective factors
- Progress since last session, timeline of major events

Range filter chips: 7d / 30d / 90d / custom.
Each item expandable to reveal source check-ins/reflections.
Data computed from existing tables (`check_ins`, `reflections`, `risk_flags`, `therapist_assignments`, `check_in_themes`, `skill_practice_log`, `session_summaries`); AI-generated narrative summaries cached per range in `pre_session_digests`-style table.

---

## Technical notes

- Edge functions to add/update: `generate-session-prep` (stream + priority), `draft-soap-note` (new, structured output), `submit-verification-review` (new).
- New migration: profile field expansion + `_pending` verification columns + `client_overview_cache` table.
- Storage buckets: `therapist-headshots` (public), `therapist-gov-id` (private, admin-only), `therapist-banners` (public), `therapist-intro-videos` (public).
- All new tables get GRANTs + RLS per project rules.
- Onboarding wizard uses the existing step framer-motion transitions — no visual redesign.

---

## Out of scope (ask if you want these too)

- Redesigning the onboarding visual identity (explicitly excluded per your instructions).
- Payment/Stripe changes for the new pricing fields.
- Client-facing therapist directory changes beyond swapping approved vs pending fields.

Approve to build, or tell me what to adjust.