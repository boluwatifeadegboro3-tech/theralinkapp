## Goal

Two related product changes:

**A. Direct Navigation principle** — every tappable item routes straight to its destination, no dead ends, no interstitials.

**B. Redesign the therapist request + invitation lifecycle** so Requests, Invitations, and Active Clients are three distinct states, kept in sync in real time, and the invite email link actually works.

---

## Part 1 — Requests hub (therapist side)

Rename `SessionRequestsCard` and its page section from "Session requests" to **"Requests"**. Convert it from a single-purpose card into a unified inbox that shows four streams from three tables:

- `client_invitations` (therapist → external email) — outgoing connection requests
- `therapist_clients` where `status = 'pending'` and the therapist is the recipient — incoming connection requests from in-app users
- `session_requests` received (client → therapist)
- `session_requests` / `session_slot_proposals` sent (therapist → client)

Each row shows:
- Type badge: `Connection Request` or `Session Request`
- Direction: `Received` or `Sent`
- Status badge: `Pending` · `Accepted` · `Declined` · `Cancelled` · `Expired`
- Person name + avatar, relative timestamp, session time when applicable
- Tap → destination:
  - Connection request received → detail sheet with Accept / Decline
  - Connection request sent → detail sheet with Cancel + resend
  - Session request received → existing session accept/propose flow
  - Session request sent → proposal detail with Cancel

Filter chips at the top: `All` · `Connection` · `Session` · `Received` · `Sent` · `Pending` · `Accepted` · `Declined` · `Cancelled`.

Live updates via a single Supabase realtime subscription across those tables so both parties see status flips instantly.

## Part 2 — Active Clients must reflect real acceptance

Today, pending invites appear as Active Clients (the "Tuddle · Disconnected · Never checked in" row in the screenshot). Fix by:

- Every list of "Active Clients" (`ClientsTab`, `ClientListTable`, `CaseloadHealth`, triage, "Requiring attention", counts) filters `therapist_clients.status = 'active'` only. Pending / declined / cancelled / expired never appear here.
- Pending outgoing invites live only inside **Requests**.
- The "Requiring Attention" strip drops the "Never checked in · Disconnected" pseudo-client entirely.
- `PendingClientCard` is repurposed as a Requests-list row, not a client row.

## Part 3 — Fix the invite link ("This invite can't be used")

Root cause: `/invite/:token` and `/join/:token` both currently call `lookup_invite_token` / `accept_invite_token`, but the flow for a recipient without an account either consumes the token during signup redirect or lands them post-signup on a URL that no longer matches. Fix:

- `Invitation.tsx` (email link target `/invite/:token`) becomes the single public entry point. It never consumes the token on mount.
- States: `loading` → `preview` (shows inviter details) → if signed out: `Create account & accept` / `Sign in & accept` / `Decline` → if signed in with matching email: `Accept` / `Decline` → `accepting` → `success`.
- Accept goes through a new edge function `accept-therapist-invite` (service-role) that:
  - Validates token (unused, unexpired, not revoked)
  - Matches `invited_email` to `auth.users.email` case-insensitively
  - Creates the `therapist_clients` row with `status = 'active'`
  - Marks invitation `accepted`, stores `used_by`
  - Idempotent — safe if user reloads
- Auth redirect flow: `/auth?redirect=/invite/:token` preserves the token so newly-signed-up users land back on the invite screen automatically; the token is only consumed after the explicit Accept tap.
- The email deep link uses `/invite/:token`; `/join/:token` becomes an alias that forwards.

## Part 4 — Invitation preview shows the inviter

The invite preview screen renders, from `profiles` of the inviting therapist:

- Photo, display name, credentials line (e.g. "Registered Therapist")
- Short bio (truncated), primary specialisms (Anxiety, Trauma, …)
- Location, languages
- Personal note the therapist typed on send
- Big `Accept` and secondary `Decline` buttons

Same component is used in both the public `/invite/:token` route and the in-app modal for existing users, so external and internal recipients see the same context before deciding.

## Part 5 — In-app delivery for existing accounts

When `send-client-invitation` detects `invited_user_id` is set (email matches an existing profile) it already writes a `notifications` row. Extend so:

- Notification `kind = 'therapist_invitation'` shows in the bell with a badge count.
- A new `IncomingRequestsCard` on the client dashboard surfaces pending therapist invitations inline (same component as bell target).
- Tapping the notification or card opens an **in-app invitation sheet** (not the public `/invite/:token` page) that reuses the preview component + Accept / Decline. Accept calls the same `accept-therapist-invite` edge function.
- Email is still sent as a fallback, but the in-app path is primary for existing users.

## Part 6 — Real-time sync of both sides

- `accept-therapist-invite`, `decline-therapist-invite`, `cancel-therapist-invite` edge functions perform all state transitions server-side so both accounts converge.
- Therapist Requests view and client dashboard both subscribe to `therapist_clients`, `client_invitations`, `session_requests`, and `notifications` filtered by their own id — so a status change on one device updates the other within a second.

## Part 7 — Direct Navigation audit (global)

Establish the rule: **every visually-actionable element navigates to its concrete destination**. Concrete sweep:

- **Notifications** (`Notifications.tsx`, bell dropdown): every row uses its `route` field to navigate to the exact target (message thread, invitation sheet, reflection, check-in, session, etc.), not `/notifications`.
- **Dashboard cards** (client + therapist): Today's Focus card → activity route; Reflections tile → `/reflections`; Progress tile → `/progress`; Thera tile → `/thera`; Find a Therapist tile → `/find-support`; Check-in row → that specific check-in `/check-in/:id`; Journal entry → `/journal/:id`.
- **Settings groupings** (`Profile.tsx`, Settings sections): each category row (Notification Settings, Privacy & Security, Language, Subscription, etc.) links to a dedicated sub-route rather than expanding an accordion or being decorative.
- **Therapist rows**: tap a marketplace card → `/therapist/:id`; tap a client row → `/therapist/client/:id`; tap a request row → its detail sheet.
- **Back navigation**: continue using the existing `navStack` / `SmartBack` so context is preserved, no jumps to home.
- Add a shared `<Tappable>` (or lint rule + code review checklist) so any card/row with `role="button"` must accept an `onClick` or `to`. Purely decorative elements lose `hover:` and cursor styles.

The audit ships as a single sweep across `src/pages/**` and the top-level dashboard/therapist component folders, each file touched only where a currently non-navigating element should navigate.

---

## Technical section

### Database

Migration:

- Add `status` transitions to `client_invitations`: ensure enum-like check accepts `pending | accepted | declined | cancelled | expired`.
- Backfill: any `therapist_clients` row whose corresponding invitation is still `pending` is downgraded to `status = 'pending'` (or deleted if never accepted). Verify with the user before running destructive backfill.
- Index `client_invitations(therapist_user_id, status)` and `(invited_user_id, status)` for the new lists.
- RLS: therapist can select their own invitations (already true); invited user (matched by `invited_user_id` or `lower(invited_email) = lower(auth.email())`) can select + update status of invitations addressed to them.

### Edge functions

- `accept-therapist-invite` (new) — token in, creates/activates `therapist_clients`, marks invitation accepted, inserts notification for therapist.
- `decline-therapist-invite` (new) — marks invitation declined, notifies therapist.
- `cancel-therapist-invite` (new, therapist-only) — cancels a pending outgoing invite.
- `send-client-invitation` — unchanged except it stops creating any `therapist_clients` row up front.

### Frontend structure

New:
- `src/pages/therapist/Requests.tsx` (or refactor within `TherapistWorkspace`) — unified inbox.
- `src/components/therapist/requests/RequestRow.tsx`, `RequestFilters.tsx`, `RequestDetailSheet.tsx`.
- `src/components/invitations/InviteePreview.tsx` — shared inviter preview.
- `src/components/invitations/IncomingRequestsCard.tsx` — client dashboard surfacing.
- `src/hooks/useTherapistRequests.ts`, `src/hooks/useIncomingInvites.ts` — with realtime subscriptions.

Refactored:
- `Invitation.tsx` — preview-first, never consumes token on mount, routes through the new edge function.
- `JoinTherapist.tsx` — alias that redirects to `/invite/:token`.
- `SessionRequestsCard.tsx` → replaced by Requests inbox surface on the therapist home.
- Client/attention lists filter to `status = 'active'`.
- Notifications, dashboards, and settings pages routed per the Direct Navigation audit.

### Rollout order

1. Migration + edge functions
2. Requests inbox + Active Clients filter
3. Invite link fix + inviter preview (public route)
4. In-app invitation surface for existing users
5. Realtime subscriptions
6. Direct-navigation sweep across pages/components
7. QA: send invite to new email, send invite to existing user, accept, decline, cancel, expire — verify both sides update live.
