# Pages rules
- Client-to-therapist invitation failures are worded by `inviteAcceptError` (JoinTherapistInvite): each server code gets its own next step, and a wrong signed-in account offers switching accounts, because a generic "no longer active" hid the real cause.
- Onboarding never sends a therapist invitation itself: it carries the therapist's details (on-device draft) to the sharing agreement page after setup, since invitations require signed consent.
