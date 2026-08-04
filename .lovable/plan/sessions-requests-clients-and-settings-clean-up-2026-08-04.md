# Sessions, requests, clients and settings clean-up

A dozen fixes across the therapist console and the client's therapist page. Grouped by area.

## 1. Approved session requests become real sessions

Today, when a therapist confirms a session request from a client, the request row is just marked "confirmed" and nothing else happens — no video session is created, so it never appears under Sessions for either side.

- On confirm, create the video session (room, time, duration) linked to that client, then mark the request confirmed.
- The therapist's "Today's Sessions" card and the workspace Sessions list refresh immediately (live updates, no reload needed).
- The same session appears for the client under Sessions on their therapist page.
- If session creation fails, the request is not marked confirmed and the therapist sees a clear error.

## 2. Sessions views: upcoming as well as past

- New "Sessions" destination in the therapist sidebar/bottom nav showing all sessions across clients, split into Upcoming, Today and Past, with client name, time, duration and status.
- Cancel and reschedule available on upcoming ones.

## 3. Join link only 10 minutes before start

- The Join button appears from 10 minutes before the scheduled start until the session's end time, for both therapist and client.
- Before that window the card shows "Join opens 10 minutes before" with the countdown instead of a link.

## 4. Session requests can be cancelled

- Client: cancel their own pending request (already partly present — make it consistent on every surface).
- Therapist: cancel/withdraw a session request or a proposed slot from the Requests inbox.
- Cancelled requests move to the Cancelled filter and notify the other side.

## 5. One discoverability toggle, and it must save

There are two "show my profile in the therapist directory" controls. Keep the one in Settings, remove the one in Profile.

Root cause of the toggle reverting: a database rule silently rolls back `discoverable` and `discoverable_status` for anyone who is not an admin, so the therapist's own change is discarded and the UI snaps back on reload. Fix by letting a therapist set their own listing state (and only that) through a controlled server-side function, leaving the anti-tampering protection in place for every other protected field.

## 6. Invitations look cleaner under Clients

- Clients view = active clients only, plus Add client and Remove client. No pending invitations mixed into the list.
- Pending invitations move into a single collapsed "Pending invitations (n)" strip at the top of Clients that links to the Requests inbox, where copy-link / resend / cancel already live.

## 7. Client row actions move to Workspace

- The per-client action buttons in front of the name (chat, video, prep, quick note, assign) move to the client's Workspace view.
- Clients list keeps only: open client, rename, remove.

## 8. Red dot on every notification surface

- A red dot/count appears on the Notifications item (sidebar, bottom nav, header bell) whenever there are unread notifications, and on Requests whenever something is awaiting a decision — mirrored on both the desktop sidebar and mobile nav, updating live.

## 9. Free-plan client limit message

The current failure is that the "Add client" endpoint collapses the real reason into a generic non-2xx error, so the therapist sees "Couldn't add client — Edge Function returned a non-2xx status code" instead of the actual cause.

- Pass the real reason through: plan limit reached, invitation already pending, email failed, etc.
- On plan limit, show a dedicated message ("You've reached the 3 clients included in Free") with an Upgrade button, not a red error toast.
- Other causes get their own plain-English message.

## 10. Saved work "See all"

- "See all" opens a dedicated Saved work page listing only therapeutic tool entries (not the full activity timeline).
- Each entry opens that specific saved entry inside its tool, not the tool's start screen or a list.

## Technical notes

- Session confirm: extend the confirm handler in `SessionRequestsCard` to call the video-session create path (`useVideoSessions.createSession`) inside one flow; realtime subscription on `therapist_client_video_sessions` added to `TodaysSessionsCard` and the new Sessions view.
- Join gating: centralise in `VideoSessionCard` — `canJoin = now >= scheduled_for - 10min && now <= end`.
- Discoverability: new security-definer RPC `set_own_discoverability(_discoverable boolean)` restricted to therapist role; `DiscoverabilitySection` calls it instead of a direct profile update; `enforce_profile_protected_columns` stays unchanged for all other columns. Remove the duplicate control from `TherapistProfileView`.
- Add-client errors: `invite-or-attach-client` currently returns `{ error: 'invitation_failed' }` 500 whenever the nested `send-client-invitation` call fails; forward the nested status and error code instead, and map codes to copy in `AddClientDialog`.
- Saved work: new `/saved-work` route backed by `useSavedWork` (no per-tool collapsing, paginated); `toolRoutes` gains an entry-id deep link (`?entry=<id>`) that each tool reads to hydrate the saved entry.
