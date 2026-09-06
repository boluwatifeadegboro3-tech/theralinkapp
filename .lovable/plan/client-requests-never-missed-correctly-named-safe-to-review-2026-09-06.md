# Client requests: never missed, correctly named, safe to review

Findings from tracing the existing system first, then the changes.

## What already works (will be reused, not rebuilt)

- A client request already creates an in-app notification for the therapist automatically, and already creates the therapist-client connection when accepted (database rules do both).
- The Requests inbox, the red count on Requests in the sidebar and bottom bar, and the notifications list all exist.
- Secure therapist-client messaging already exists (chat window, drawer, unread counts) and is restricted to connected pairs.

## 1. The wrong name ("Dr Richards") - actual cause

This is not a typo on screen. The therapist dashboard greeting builds a name itself: it takes the account nickname, guesses a surname from it, and prints a literal "Dr." in front of it. So every therapist is greeted as "Dr. <guessed surname>" regardless of who they are or what title they hold. The profile picture initials also fall back to the letters "DR" when no name is set.

Fix:
- Greet with the therapist's own saved public display name (or nickname), and prefix a title only when that therapist has actually chosen one on their profile (the profile already stores a professional title). No title chosen, no title shown.
- Replace the "DR" initials fallback with initials from the real name, or a neutral icon.
- Sweep the app for any other invented, cached or placeholder therapist identity in real screens; sample names inside email previews and marketing mock-ups stay as they are, since no real user ever sees them as their own name.
- Everywhere a therapist name is shown to a client, it comes from that therapist's own profile record.

## 2. Email for new client requests - fix, don't duplicate

The email template and sender already exist. The reason therapists are not getting mail:
- Only one of the two ways a client can send a request triggers the email. Requests sent from the therapist directory send no email at all.
- Where it does fire, it runs in the client's browser and silently swallows every failure, so nothing is logged and nothing retries.

Fix: send the email from the server whenever a request row is created, whichever route created it, honouring the therapist's preference. Content stays safe: the client's first name only, no message body, no email address, no wellbeing detail - just "someone is waiting for your response" and a button to the request behind normal sign-in.

## 3. Dashboard: impossible to miss

New band at the top of the therapist dashboard, above everything else:
- With pending requests: "Client requests - 1 awaiting your response" and a Review request button.
- With none: a quiet "No pending client requests" line.
- Updates live and matches the count badge already on Requests.

## 4. Client request preview before deciding

Opening a pending request shows a preview panel with only what the client has chosen to share: chosen display name, what they are looking for support with, focus areas, preferred session format, general availability and their note. Nothing else from their account. Accept and Decline sit at the bottom of the preview.

## 5. Statuses and next action

Each request shows Pending, Accepted, Declined, Expired or Cancelled with a plain sentence:
- Pending: "Sarah is waiting for your response." [Review request]
- Accepted: "Sarah is now one of your Theralink clients." [Message Sarah]

Accepting opens the secure conversation directly from the request. Declining is respectful and final.

## 6. Client side

On acceptance the client is told they have been accepted, with a Message your therapist button. On decline they get a respectful note and a link back to keep looking. Both sides get unread message notification.

## 7. Notification preferences

New email switches in therapist settings: New client requests (on by default) and New client messages. Important account mail stays on.

## 8. Privacy and access

Preview data comes through a restricted server function that only returns the limited fields, and only to the therapist the request was sent to. Request and conversation access stays scoped by the existing database rules, so changing an id in the address bar cannot reach another therapist's client. Nothing sensitive travels in email.

## Technical notes

- `src/components/therapist/dashboard/HomeView.tsx` line ~244: drop the literal `Dr.` and `lastNameFromNickname`; use `profiles.professional_title` + `public_display_name || nickname`. `TherapistHeader.tsx` `initialsFor` fallback `'DR'` -> neutral.
- Add a small shared `therapistDisplayName(profile)` helper so every surface formats identically.
- Emails: new edge function `notify-therapist-client-request` invoked from a database trigger on `client_requests` insert (via `pg_net`/queue path already used by other notifications), replacing the browser-side call in `TherapistProfilePage.tsx`; `TherapistMarketplace.tsx` needs no client-side call after this. Reuses the existing `therapist-new-connection-request` template; template body trimmed to remove the client email and note.
- Preview: new security-definer RPC `get_client_request_preview(_request_id uuid)` returning `public_display_name`, `support_goals`/`custom_onboarding_goals`, `public_focus_areas`, `public_session_format`, `public_availability`, `pronouns` and the request message, guarded by `therapist_user_id = auth.uid()`. New `ClientRequestPreviewDialog` used from `SessionRequestsCard` and the dashboard band.
- Migration: add `email_client_requests boolean default true` and `email_client_messages boolean default true` to `notification_preferences`; surface both in `TherapistNotificationPreferencesCard.tsx`.
- Dashboard band: reuse `useTherapistRequestCount` (already realtime) in a new `PendingRequestsBanner` rendered at the top of `HomeView`.
- Post-accept messaging: the existing `trg_client_request_response` trigger already inserts the `therapist_clients` row; the accepted row gains a Message button opening `ChatDrawer` with that `therapist_clients.id`.
- Verification: run the full Client A -> Therapist B flow against the preview with two accounts, including an id-tampering check on the preview RPC and the conversation.
