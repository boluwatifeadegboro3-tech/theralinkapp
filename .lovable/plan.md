## Goals

Fix the therapist-side onboarding and connection loop so therapists are routed correctly on approval, can actually invite/accept clients, see session requests, and message them — and tighten what each side sees on the dashboard.

## 1. Auto-route therapists the moment they're approved

File: `src/pages/TherapistPending.tsx`
- Add a Supabase Realtime subscription on `therapist_applications` filtered by `user_id=auth.uid`.
- When `status` flips to `approved`, call `refetch()` then `navigate('/therapist')` immediately (no sign-out required).
- Also add a lightweight 30s polling fallback in case realtime isn't enabled.

## 2. Clean up the dashboard "two big cards" stack

File: `src/pages/Dashboard.tsx` and `src/components/dashboard/WelcomeCard.tsx` + the "Theralink now understands more of life" card (life-experience upsell).
- Only show one onboarding-style card at a time. Priority: Welcome (new users, first 7 days) > Life-experience upsell > nothing.
- Collapse both into compact single-line cards with a chevron once the user has done a check-in, instead of two full hero cards stacking.

## 3. "Add your first client" — real invite email when client is not on Theralink

Files: `src/pages/Therapist.tsx` (add-client modal), `supabase/functions/send-external-client-invite/index.ts` (or new `send-client-invite`), `supabase/migrations`.
- On submit, look up the email in `profiles`:
  - If client exists → create row in `therapist_clients` (status `pending_client_accept`) and a `notifications` row for the client asking them to accept.
  - If client doesn't exist → insert a `therapist_invite_tokens` row (therapist_id + email + token) and send a branded email via `send-transactional-email` with a new template `therapist-client-invite.tsx`. The link goes to `/auth?invite=TOKEN`.
- On signup with `?invite=`, after the user is created, call a new RPC `redeem_therapist_invite(token)` that creates the `therapist_clients` link and marks the token used. The new client lands on the dashboard already paired with the therapist.

## 4. "Request session" from Find a therapist is broken (esp. after a prior rejection)

Files: `src/pages/FindSupport.tsx`, `src/pages/TherapistProfilePage.tsx`, table `public_session_requests`.
- Current insert likely fails the unique/RLS check when a prior `rejected` row exists for the same (client_id, therapist_id).
- Fix: change the insert to an upsert keyed on `(client_id, therapist_id)` that resets `status='pending'`, clears `responded_at`, and bumps `created_at`. Add a DB unique index + matching `ON CONFLICT … DO UPDATE` migration, or change RLS/insert policy so re-requests after rejection are allowed.
- Surface real error toasts instead of silent failure.

## 5. Make "What I help with" customizable

Files: `src/lib/therapistFocusAreas.ts`, `src/components/therapist/TherapistAvailabilityManager.tsx` / discoverability form, `therapist_credentials.specialties` (already string[]).
- Mirror the signup pattern (custom-specialty input) into the Discoverability form: chip grid + a text input + "Add" button that pushes a free-text chip into the selected array.
- Persist custom values to `specialties` directly; on render, merge presets ∪ saved custom values so user-added chips re-appear as selectable.

## 6. Connection-request visibility

- Client UI (`src/pages/MyTherapist.tsx`, FindSupport's "pending" state): hide requests where `created_by = client` (i.e. the client themselves initiated). Only show inbound requests where `created_by = therapist`.
- Therapist UI (`src/components/therapist/SessionRequestsCard.tsx`, `TherapistAssignmentsCard.tsx`): only show requests where `created_by = client`.
- Requires adding a `created_by` (or `initiated_by`) column to `public_session_requests` / `therapist_assignments` if missing, defaulted by the insert sites.

## 7. Session requests not showing on therapist dashboard + no Accept on Clients tab

Files: `src/components/therapist/SessionRequestsCard.tsx`, `src/pages/Therapist.tsx` (Clients tab), `src/components/therapist/AssignmentsTab.tsx`.
- Debug query: the card likely filters by `therapist_id = auth.uid()` but the inserts from FindSupport write to `public_session_requests` with the marketplace therapist id; verify the column name and RLS, fix the select.
- Add an explicit "Pending requests" section at the top of the Clients tab with Accept / Decline buttons that call `respond-session-request` and on accept create the `therapist_clients` row.

## 8. "Your therapist communicates inside sessions only" message

File: `src/hooks/useTherapistClientChat.ts`, `src/components/communication/ChatWindow.tsx`, `src/pages/MyTherapist.tsx`.
- This string fires when the therapist hasn't enabled between-session messaging on their settings (`profiles.allow_between_session_messages` or similar flag).
- Two-part fix:
  1. Default that flag to `true` for new therapists and backfill existing therapists to `true`.
  2. Expose the toggle clearly in Therapist Settings → Communication, and replace the blocking message with a softer "Your therapist hasn't enabled messaging — request a session instead" + Request button.

## Technical notes

- New migration needed: `created_by` column on request tables, unique index for re-request upsert, default `allow_between_session_messages=true`, optional `therapist_invite_tokens` schema check.
- New edge function or reuse `send-external-client-invite` for the client invite email + a new transactional template.
- New RPC: `redeem_therapist_invite(token uuid)` security definer.
- All new public-schema tables/columns get explicit GRANTs + RLS policies per project rules.

## Out of scope

Visual redesign of the dashboard beyond consolidating the two stacked cards; full rework of the messaging UI.