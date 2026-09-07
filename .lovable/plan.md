# What's left on the client-request work

Most of the list is now in place. Verified as done:

- The greeting and profile initials come from the therapist's own saved name and title. No invented "Dr".
- Both ways a person can send a request now trigger the same server-side email, which contains only a first name and a sign-in link.
- The therapist dashboard shows a "X client requests waiting for your response / View request" line at the top, updating live.
- The requests inbox opens a preview of only what the person chose to share, with Accept and Decline, and a Message button after accepting.
- The two email switches (new client requests, new client messages) are in therapist settings, both on by default.

## Remaining

### 1. Client side after a decision
On the client's Connections page, an accepted request should say clearly that the therapist accepted and offer a "Message your therapist" button that opens the same secure conversation. A declined request should show a respectful line plus a "Keep looking" link back to the directory. Today the declined tab is only a records list and the accepted tab has no direct way into the conversation.

### 2. Message notifications both ways
Confirm a new message notifies the other side (client and therapist), and that the therapist's "New client messages" email switch is actually honoured when a client sends a message.

### 3. Full end-to-end test
Run Client A -> Therapist B on the live preview: send request, check the email is queued, open the request, confirm the client details and therapist name are right, accept, confirm the conversation exists, message both ways, confirm both get notified. Also check that changing an id in the address bar cannot reach another therapist's request or conversation.

## Technical notes

- `src/pages/Connections.tsx`: accepted rows need the matching `therapist_clients.id` so `ChatDrawer` can open; declined/expired/cancelled rows get a short status sentence plus a link to `/find-support`.
- Message notifications: verify the insert trigger on `therapist_client_messages` creates a `notifications` row for the recipient; add an email path gated on `notification_preferences.email_client_messages` only if it is missing.
- Verification uses a signed-in preview session for each role.
