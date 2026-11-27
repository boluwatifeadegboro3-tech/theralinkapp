# Clients invite their own therapist + more pressure Moments

## Part 1: Invite your own therapist

Theralink can already send an invite email to a therapist, but clients only see this during onboarding. This part makes it available at any time and makes sure the therapist gets the full picture as soon as they connect.

**For clients**
- An "Invite my therapist" card on My therapist, in the Menu and in Settings. The client enters the therapist's name, email and an optional note.
- Before sending, the client sees a clear list of what the therapist will be able to see and agrees to it:
  - Profile and age
  - Intake answers
  - Check-ins and mood history
  - Moments
  - Reflections and journal entries the client has chosen to share
  - Toolkit and Programme activity
  - Coping plans
  - Assessments
  - Safety flags
- The client can see the invite's status (Sent / Accepted), send it again or cancel it.
- They get a notification and email when the therapist joins.

**For the therapist**
- The email link takes them to sign up or sign in. If they aren't a therapist yet, they go through the usual application, and the invite waits until they're approved and then connects automatically.
- Once connected, the client appears straight away in the therapist's client list with a "New: invited you" label. Their full client view opens with all of the client's past history already filled in: intake, check-ins, Moments, assignments, coping plans and session brief. Nothing has to be requested.
- The client can still disconnect at any time. Disconnecting hides their history again, as it does now.

## Part 2: More pressure Moments
Seven more help-first Moments, each with its own new photo, built the same way as the six from last time. Each one is also listed in Quick relief.
- Fear of disappointing people
- All-or-nothing thinking
- Being too hard on yourself
- Overthinking exhaustion
- Trying to control everything
- Struggling to ask for help
- Pressure to have life figured out

## Checks
- Invite a therapist with a test client, accept with a test therapist, and confirm the full history shows immediately.
- Open each new Moment on a phone-sized screen.

## Technical details
- Reuse `client_therapist_invites`, `send-client-therapist-invite`, `JoinTherapistInvite` and `accept_client_therapist_invite`. Extract the onboarding invite form into a shared `InviteMyTherapistCard`.
- Add list/resend/cancel for the client's own invites (owner-scoped RLS or RPC).
- Acceptance records the client's sharing consent on the connection (`therapist_clients.settings`) and inserts a `connection_history` row. This means the existing therapist read functions, which require an active connection, return the full backfilled history.
- If the therapist is still pending approval, keep the token and finish the connection automatically when `admin_approve_therapist_application` runs.
- Moments: add entries to `PRESSURE_MOMENTS`, routes, `momentImages`, Quick relief IDs and the support-chat allowed list.
