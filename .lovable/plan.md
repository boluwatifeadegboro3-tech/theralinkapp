## Goal

Make `/find-support` fully functional by enabling therapists to opt in, letting Samuel moderate at speed, and notifying both sides on new session requests. Also normalize the brand to "Theralink" everywhere.

---

## 1. Therapist Discoverability (in `/settings/profile`)

Add a new "Discoverability" section to the therapist settings view (`src/components/therapist/TherapistSettingsView.tsx`).

- Headline: "Be findable by new clients"
- Description: "Theralink can list you on our public 'Find a therapist' page, where new clients can discover you and request sessions. You control whether to be listed."
- Master toggle (default OFF): "List me on Theralink's Find a therapist page"

**First-time flow** (modal/sheet stepper) — all required:
- Public display name
- Photo upload with crop (new `therapist-public-photos` storage bucket, public-read, owner-write)
- Modality — free text + chip suggestions (Integrative, CBT, Psychodynamic, Person-centred, Humanistic, EMDR, Schema)
- Region/city (UK only — text input with simple validation)
- Public bio — textarea, 280 char max, live counter, helper text "2 sentences"
- Languages — multi-select chips
- Accreditation body + registration number (private; for moderation)
- Optional toggle: "Show my accreditation publicly"

On submit → set `discoverable = true`, `discoverable_status = 'pending'`, store fields on `profiles`, fire `notify-admin-new-listing` edge function (email Samuel + insert in-app notification row).

**After first setup:**
- Toggle stays visible. Flipping OFF immediately hides them from `/find-support` regardless of `discoverable_status`.
- All fields editable via an "Edit public listing" panel. Any edit re-sets status to `pending`.
- Status badge displayed: Pending review / Approved & live / Changes rejected (with reason).

---

## 2. Admin Moderation Queue (`/admin/moderation`)

New private route, gated to Samuel's email (`info@theralinkapp.me`) via a `RequireAdminEmail` guard reading `auth.user().email`.

Layout:
- Pending count header
- **Pending listings** — card list showing: photo, therapist name, email, public bio, modality, region, languages, accreditation body + reg number, submitted-at timestamp
  - **Approve** → sets `discoverable_status = 'approved'`; sends confirmation email ("You're now listed — here's your public link: theralinkapp.me/find-support")
  - **Reject** → modal with free-text reason; sets status to `rejected`, stores `discoverable_rejection_reason`, emails the therapist with the reason, re-opens their setup flow on next visit
- **Approved listings** — secondary list with "Remove from public page" button (resets status to `pending`)

New columns on `profiles`: `discoverable_rejection_reason text`, `discoverable_submitted_at timestamptz`, `discoverable_show_accreditation bool`, `accreditation_body text`, `accreditation_number text`, `public_photo_url text`, `public_display_name text`.

Update `get_discoverable_therapists()` RPC to only return rows where `discoverable = true AND discoverable_status = 'approved'`.

---

## 3. Session Request Notifications

When a client submits the Request a Session form on `/find-support`:

- Insert into `public_session_requests` (already exists) — add columns: `status` ('new'|'accepted'|'declined'), `responded_at`, `decline_reason`.
- Trigger edge function `notify-therapist-session-request`:
  - Email therapist (templated): client name, email, context, preferred times, "Open in Theralink" button → `/therapist?tab=requests&request=<id>`
  - CC `info@theralinkapp.me` (controlled by a `cc_admin_on_requests` flag in a small `admin_settings` table so it can be turned off later)
  - Insert in-app notification row → bell badge increments via existing `useMessageNotifications` pattern (extend hook or add `useTherapistRequestNotifications`)

**Therapist dashboard — new "Session requests" section** (in command center, new tab `requests`):
- List of incoming requests with Accept / Decline buttons
- **Accept** → triggers existing client-invitation flow (creates connection invite via existing therapist-connections logic), emails client a confirmation with connection link, marks request `accepted`
- **Decline** → modal optional note; sends client polite template: "Unfortunately I'm not taking new clients right now. You may want to try one of the UK directories at theralinkapp.me/find-support." Marks request `declined`.

---

## 4. Brand Casing Fix

Search-replace `TheraLink` → `Theralink` across the entire codebase (UI strings, email templates, JSON-LD, manifest, sitemap notes, i18n locale files, README). Logos/wordmarks left alone if they're SVG. Specifically including the `/find-support` empty state.

---

## Technical Details

**Migration** (single SQL):
- `profiles` add: `public_display_name`, `public_photo_url`, `accreditation_body`, `accreditation_number`, `discoverable_show_accreditation bool default false`, `discoverable_rejection_reason text`, `discoverable_submitted_at timestamptz`
- `public_session_requests` add: `status text default 'new'`, `responded_at timestamptz`, `decline_reason text`
- `admin_settings` table (single row): `cc_admin_on_requests bool default true`
- Storage bucket `therapist-public-photos` (public read; owner-write RLS via `(storage.foldername(name))[1] = auth.uid()::text`)
- Update `get_discoverable_therapists()` to include new public fields and filter approved+discoverable
- New `has_admin_email(uid)` security-definer function for moderation route gating

**Edge functions** (new):
- `notify-admin-new-listing` — email Samuel + insert notification
- `notify-therapist-session-request` — email therapist (CC admin per setting) + insert notification
- `respond-session-request` — handles accept (creates invite, emails client) / decline (emails client)

All emails go through existing `send-transactional-email` with new React Email templates added to the registry: `admin-new-listing`, `therapist-listing-approved`, `therapist-listing-rejected`, `therapist-new-session-request`, `client-session-request-accepted`, `client-session-request-declined`.

**Routes:**
- `/admin/moderation` (lazy, admin-email gated)
- Therapist dashboard: add `requests` tab + deep link param

---

## Test Walkthrough (delivered after build)

1. **Discoverability** — Sign in as test therapist → Settings → toggle ON → fill form → submit → see "Pending review" badge.
2. **Moderation** — Sign in as Samuel (`info@theralinkapp.me`) → `/admin/moderation` → see pending entry → Approve.
3. **Public listing** — Open `/find-support` logged out → therapist appears.
4. **Session request** — Submit form as visitor → therapist receives email + bell badge; Samuel CC'd.
5. **Accept** — Therapist opens dashboard `requests` tab → Accept → client receives invitation email with connection link.
6. **Reject path** — Repeat with Reject; therapist setup flow re-opens with Samuel's reason shown.

---

## Build Order

1. Migration + storage bucket + brand casing sweep
2. Email templates + edge functions
3. Therapist discoverability UI in settings
4. Admin moderation route
5. Session-requests tab on therapist dashboard + accept/decline flows
6. End-to-end smoke test, then walkthrough

Approve and I'll ship.