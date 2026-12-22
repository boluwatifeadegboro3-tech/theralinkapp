# Pages rules
- Client-to-therapist invitation failures are worded by `inviteAcceptError` (JoinTherapistInvite): each server code gets its own next step, and a wrong signed-in account offers switching accounts, because a generic "no longer active" hid the real cause.
- Onboarding never sends a therapist invitation itself: it carries the therapist's details (on-device draft) to the sharing agreement page after setup, since invitations require signed consent.

- Files a therapist applicant picks before sign-up (ID, photo) live only in the on-device store in `src/lib/guestTherapistFiles.ts` (one day, cleared on sign-out) and upload after adoption, so nothing reaches storage without an account.
- An invited person is connected by `acceptPendingInvitation` at the end of client onboarding (stored invite token), never by a review screen; finished invitation screens are marked gone (`markRouteGone`) so Back skips them.
