## Overview

Three related workstreams: (1) redesign the onboarding tour as a role-aware, interactive walkthrough, (2) build a full Connections system with pending/accepted/declined/history + email + in-app + dashboard notifications on both sides, (3) expand the therapist profile with required/optional fields, drafts, a completeness score, and directory-visibility gating.

---

## 1. Role-aware interactive tour

Replace `src/components/onboarding/AppTour.tsx` with a new spotlight-style walkthrough.

**Client tour (5 steps):**
1. Welcome to TheraLink — secure mental health platform, supports wellbeing in or out of therapy.
2. Start here — spotlight the Home tab, explains check-in + Today's Focus + personalised guidance.
3. Where to go — decision guide with tappable rows spotlighting: Thera, Reflections, Progress, Find a Therapist, Connections.
4. Your privacy — private by default; therapists only see what you explicitly share.
5. You're ready — single CTA "Start my first check-in" → navigates to `/checkin`.

**Therapist tour (5 steps):** Dashboard → Inviting clients → Reviewing shared reflections → Managing clients → Profile & Settings. Each step spotlights the matching nav item in the therapist shell.

**Mechanics:**
- New `SpotlightTour` component: full-screen dim overlay with a cut-out (SVG mask) around a target element resolved via `data-tour` attribute; auto-scrolls target into view; animated tooltip card with title/body/CTA/skip; keyboard + swipe navigation.
- Add `data-tour="home|thera|reflections|progress|find-therapist|connections|profile"` on the client nav items, and `data-tour="dashboard|invite-clients|shared-reflections|clients|profile-settings"` on the therapist nav.
- Role detection via `useAuth().profile.role` picks the correct step array. Stored keys: `theralink_tour_client_seen`, `theralink_tour_therapist_seen`.
- Trigger conditions unchanged (new users, once per role).

---

## 2. Connections system (both sides)

### 2a. New page `/connections` (client)

Tabs: **Pending · Connected · Declined · History**.

- **Pending** — merges outgoing requests (from client → therapist, status `pending`) and incoming invitations (from therapist → client, status `pending`). Each row shows initiator, therapist/client info, date. Actions: **Cancel** (outgoing), **Accept / Decline** (incoming).
- **Connected** — active therapists. Actions: View profile, Share/Stop sharing reflections toggle, Disconnect.
- **Declined** — declined by either party, read-only.
- **History** — audit log of status changes.

Dashboard card `<ConnectionsCard>` appears only when the client has any pending item; links to `/connections`.

### 2b. Therapist Dashboard "Session Requests / Connections" tab

Sub-tabs: **Pending · Accepted · Declined · Cancelled · Expired**. Existing session-request UI is extended, not replaced. Accept/Decline updates status; connection only becomes Accepted after the *client* accepts a therapist-initiated invite (never auto-accepted on send).

### 2c. Data model

New table `public.connection_requests`:
- `initiator_role` (`client` | `therapist`), `client_user_id`, `therapist_user_id`, `client_email` (nullable — for invites to non-users), `status` (`pending`/`accepted`/`declined`/`cancelled`/`expired`), `message`, `expires_at` (default `now() + 30 days`), `responded_at`, `initiated_at`, timestamps.
- Unique partial index: one active pending row per (client, therapist) pair.
- RLS: client sees rows where `client_user_id = auth.uid()` OR `client_email = auth.email()`; therapist sees rows where `therapist_user_id = auth.uid()`.
- New `connection_history` table for the History tab (append-only status transitions).
- Nightly `pg_cron` job flips overdue `pending` rows to `expired`.
- On `accepted`, trigger inserts into existing `therapist_clients`.

Existing `session_requests`, `client_invitations`, and `therapist_clients` tables are retained. A migration backfills `connection_requests` from them so nothing is lost.

### 2d. Notifications & emails

Whenever a request/invite is created, accepted, declined, cancelled, or expired:
- Insert a `notifications` row with a `route` deep-link to `/connections?tab=…` (client) or `/therapist?tab=connections&…` (therapist).
- Send a transactional email via existing `send-transactional-email` pipeline. New templates:
  - `client-connection-request-received` (therapist → their client)
  - `therapist-connection-invite-received` (therapist → prospective client, existing account)
  - `therapist-connection-invite-external` (therapist → non-user, includes secure sign-up link that pre-attaches the invite)
  - `connection-accepted`, `connection-declined`, `connection-cancelled`, `connection-expired` (both directions where relevant)
- Resend action available on expired invitations for both sides.
- External-user sign-up flow: token in URL → after account creation, edge function links pending invite to the new `user_id` so it appears under Pending.

---

## 3. Therapist profile expansion

### 3a. Required fields (must be complete before directory visibility & accepting new clients)

Full name, professional headshot, professional title, registration/licence #, years of experience, specialties, modalities, languages, session formats (Online / In Person / Both), country, timezone, hourly rate + currency, professional bio (min 150 chars), "who I work best with", availability windows.

### 3b. Optional fields

Intro video, sliding-scale info, insurance accepted, education, professional memberships, website, social media, additional certifications, office address.

### 3c. Draft + completeness

- Add `profile_status` (`draft` | `published`) and `profile_completeness` (int 0–100) columns to `profiles`.
- Server-side function recomputes completeness on update; visibility in `therapist_profiles_public` view is gated on all required fields present AND `profile_status = 'published'`.
- Therapist settings page shows a **Profile Completeness** card: percentage + checklist of missing required items with jump-to-field links.
- "Publish" button disabled until 100% of required fields are filled; explains what's missing.

### 3d. Public therapist profile page updates

Extend `TherapistProfilePage.tsx` to display all new fields with sensible sectioning (About, Credentials, Practice details, Availability, Fees, Extras). Preserves current design tokens.

---

## Technical section

- **New files:** `src/components/onboarding/SpotlightTour.tsx`, `src/components/onboarding/clientTourSteps.ts`, `src/components/onboarding/therapistTourSteps.ts`, `src/pages/Connections.tsx`, `src/components/connections/{PendingTab,ConnectedTab,DeclinedTab,HistoryTab,ConnectionCard}.tsx`, `src/components/dashboard/ConnectionsCard.tsx`, `src/components/therapist/settings/ProfileCompletenessCard.tsx`, four new React Email templates under `supabase/functions/_shared/transactional-email-templates/`, edge functions `create-connection-request`, `respond-connection-request`, `cancel-connection-request`, `resend-connection-invite`, `link-invite-on-signup`, `expire-connections-cron`.
- **Migrations:** create `connection_requests`, `connection_history`, backfill from `session_requests` + `client_invitations`, add `profile_status` + `profile_completeness` + new optional/required columns to `profiles`, update `therapist_profiles_public` view, add cron for expiry, add trigger to insert into `therapist_clients` on accept.
- **Routing:** add `<Route path="/connections" …>` and add "Connections" to client bottom nav + desktop sidebar; add `data-tour` attributes on all nav items referenced by the tour.
- **Existing UI touched:** Dashboard (mount `ConnectionsCard` conditionally), TherapistDashboard requests tab (add sub-tabs), TherapistProfilePage (render extra fields), TherapistOnboarding + Settings (new fields + completeness card), FindSupport / TherapistMarketplace request button (writes into new `connection_requests` table via edge function; keeps existing UX).
- **Email registry** updated with the four new template names.
- All deployed edge functions redeployed after changes.
