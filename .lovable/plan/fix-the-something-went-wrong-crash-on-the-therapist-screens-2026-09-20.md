# Fix the "Something went wrong" crash on the therapist screens

## What is happening

The error screen appears with a message about `request-count-...`. This comes from the live-updating badge that counts requests waiting for a response.

Each live-update connection is named after the signed-in person only. When the same badge is mounted twice at once (for example the sidebar and the bottom bar both showing it, or a quick re-render on navigation), the second one reuses a connection that is already running and tries to attach to it too late. That throws the error, which the error boundary turns into the full "Something went wrong" page.

## The fix

1. Give every live-update connection a name that is unique per mount, not only per person, so two copies never collide. Apply this to the requests badge first, then to the other live counters and lists that share the same naming pattern (unread messages, notifications, invitations, therapist sessions/messages/requests views, chat, journey data).
2. Make attaching to a live connection safe: if setting one up fails, the screen should keep working with the data it already loaded rather than crashing. Live updates degrade quietly; the numbers still refresh on load and on the existing periodic refresh.
3. Guard against a stale connection being left behind when a screen unmounts quickly.

Nothing about what is counted or displayed changes.

## Technical notes

- `src/hooks/useTherapistRequestCount.ts`: channel topic `request-count-${user.id}` → append a per-effect unique suffix; wrap `.subscribe()` in a try/catch that logs and returns without breaking render.
- Same treatment for the other `supabase.channel(...)` call sites found in: `useTherapistUnreadMessageCount`, `useNotifications`, `useMessageNotifications`, `useUserIntelligence`, `useJourneyData`, `useTherapistClientChat`, `TherapistPending`, `Therapist.tsx`, `HomeView`, `MyTherapist`, `MyTherapistCard`, `PendingInvitationsCard`, `TherapistConnectionBanner`, `TherapistSessionsView`, `TherapistMessagesView`, `SessionRequestsCard`.
- No database or policy changes.

## Verification

- Open the therapist screens and switch between Requests, Clients and Messages repeatedly; confirm no error screen and the badge count stays correct.
- Confirm a new request still updates the badge without a manual refresh.
- Type check passes.
