# Remaining Boundaries Workstream — Ship All

Three deferred workstreams in one pass. Everything else from the earlier plan is already live.

---

## 1. Merged onboarding wizard with mandatory Discovery Profile

Rework `TherapistApplicationForm.tsx` into a single 6-step wizard so there's no separate "Discovery profile" flow later:

1. Account & identity (existing)
2. Credentials — license type, accreditation body, registration number (private, verified internally)
3. Specialties & focus areas (already expanded + custom input)
4. **Discovery profile** (new merged step)
5. Boundaries (existing)
6. Therapist Agreement (existing)

### Discovery Profile — mandatory (block Next until filled)
- Profile photo
- Public display name
- Professional title / modality
- Short bio
- Location
- Session format (Online / In person / Both)
- ≥1 language
- Accreditation body
- Registration number (private by default)
- Currently accepting new clients (Yes/No)

### Optional
- Pronouns, qualifications, years of experience, session fee, sliding scale, typical availability, "Show accreditation on public profile" toggle (default off)

### Fixes
- Per-step Zod validation with inline errors; Next disabled until valid
- One transaction on submit: writes `therapist_applications` + `profiles` fields
- Remove any separate discoverability page/route (redirect to `/therapist` if visited)

### Data model (single migration)
`profiles` gets: `professional_title text`, `short_bio text`, `location text`, `session_format text` (enum-checked `online|in_person|both`), `languages text[]`, `accepting_new_clients bool`, `pronouns text`, `qualifications text`, `years_experience int`, `session_fee_min numeric`, `session_fee_max numeric`, `sliding_scale bool`, `typical_availability text`, `show_accreditation_public bool default false`, `registration_number_verified_at timestamptz`. (`custom_specialties` already exists per memory.)

No RLS changes — `profiles` policies already scoped by `auth.uid()`.

---

## 2. Therapist Dashboard — Recent Check-ins redesign

Replace flat check-in list in `TherapistDashboardView` right rail with two new components:

**`RecentCheckInsPanel.tsx`** (last 5)
- Trend header strip: 📈 mood delta / 🔥 streak / ⚠️ no check-in for N days (computed from same 14-day fetch already running)
- Rows: date · Mood/10 · Stress/10 · primary tag (human label from `tagLabels.ts`) · Shared/Private badge
- Footer: "View all check-ins →"
- Row click → opens `CheckInDetailDrawer`

**`CheckInDetailDrawer.tsx`** (side sheet)
- Mood, stress, body map, feeling tags, journal reflection (if shared), AI summary (if enabled), coping tools completed, therapist notes field

**Privacy (hard filter):**
- Update `get_client_checkins_for_therapist` RPC (or add a WHERE) so only `is_shared_with_therapist = true` rows return
- Client-side query in dashboard also filters — belt-and-braces

Wire into `TherapistDashboardView` replacing the current `AlertsPanelCard` position or as a new stacked card above it (keep alerts + quick note).

---

## 3. Email notifications to therapists

Two new React Email templates in `supabase/functions/_shared/transactional-email-templates/`:

- `therapist-new-connection-request.tsx` — "{Client name} wants to connect with you on Theralink"
- `therapist-new-session-request.tsx` — "{Client name} requested a session"

Register both in `registry.ts`.

Trigger points (existing edge functions or a small new `notify-therapist` function that reads the DB event):
- New row in `therapist_clients` with status = `pending` (connection request)
- New row in `session_requests` or `public_session_requests`

Each trigger calls `send-transactional-email` with `templateName`, `recipientEmail` (therapist), `idempotencyKey` = `<event>-<row.id>`, `templateData`.

Deploy `send-transactional-email` after template edits.

---

## Not changing
- Boundaries UI, agreement copy, invite acceptance flow, sidebar theme, external client flow, demo client removal — all already shipped this session.
- Existing approved therapists: unaffected. New signups + rejected/pending therapists get the merged wizard.

## Technical

**Files edited:** `TherapistApplicationForm.tsx`, `TherapistDashboardView.tsx`, `types.ts` (regenerated), `registry.ts`.
**Files created:** `RecentCheckInsPanel.tsx`, `CheckInDetailDrawer.tsx`, `therapist-new-connection-request.tsx`, `therapist-new-session-request.tsx`, one migration for `profiles` columns + RPC filter.
**Rollout risk:** Wizard adds required fields — existing pending applications keep working (fields nullable at DB level; validation is client-side per step so old drafts don't get retroactively blocked).
