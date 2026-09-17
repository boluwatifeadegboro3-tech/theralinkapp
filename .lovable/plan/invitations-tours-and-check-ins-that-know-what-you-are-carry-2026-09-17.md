# Invitations, tours, and check-ins that know what you are carrying

## 1. Invitation emails are not reaching clients (needs your action)

The invites are being created correctly, but every email is being rejected because the sending domain for `theralinkapp.me` never finished verifying — DNS verification timed out after 7 days. Both recent sends (your client invite and a connection-request notice) failed for this reason.

To fix it, these records need to exist at whoever manages DNS for theralinkapp.me:

```text
TXT  _lovable-email.theralinkapp.me   lovable_email_verify=2a726b58f754f7b54a1ca9c28b09a4f696594c6e8d7ca5cd136e3912800ecb92
NS   notify.theralinkapp.me           ns3.lovable.cloud
NS   notify.theralinkapp.me           ns4.lovable.cloud
```

Once they are in place, re-verify in Project Settings -> Email. Until that is done, no invitation or notification email can be delivered, no matter what we change in the app.

Alongside that, I will make the failure visible instead of silent: when an invite email cannot be sent, the therapist sees "Invitation created, but the email could not be sent" with the invite link ready to copy and share, rather than a success message.

## 2. The invitation screen recognises who is looking

When the person opening an invite link is the therapist who sent it, the screen will no longer show the pink mismatch warning. Instead: "This is the invitation you sent to tifesam8@gmail.com", the status, and buttons to copy the link or resend it.

For anyone else signed in with a different address, the notice stays but reads calmer, and signing out carries the invited email into the sign-in screen so they land back on the invite already matched.

## 3. Rebuilt pending invitation row (second screenshot)

The current row squeezes an avatar, a full email, a date, a badge and two icon buttons into one line, so everything wraps into a broken column on a phone. New layout:

- Line one: the invited email on its own, truncated in the middle so the domain stays readable, with the status pill beside it.
- Line two: "Sent 17 Sep, expires 1 Oct" as one quiet line.
- Line three: text actions — Resend, Copy link, Cancel — as proper labelled buttons instead of bare icons.

Same treatment on desktop, just laid out across instead of stacked.

## 4. Tours that show properly and cover the right things

- Fix positioning: the annotation card is clamped inside the viewport with a safe margin, so it never sits half off-screen or over the thing it is pointing at; if a step's target is missing, that step is skipped rather than pointing at nothing.
- Client tour covers: focus areas, first check-in, Today's Focus, Toolkit, Progress.
- Therapist tour covers: profile, requests, clients, sessions, plus the client workspace.
- Each step opens the real screen it describes, keeps the resume behaviour already in place, and is shown once per role.

## 5. Check-ins connect to what you are carrying

Today, Carrying is a static list on your profile and check-ins save nothing that links back to it. That changes:

- Thera infers which Carrying item a check-in relates to, from what you wrote and the words you chose.
- The result shows on the check-in summary as "This felt like: Work stress" with a quiet way to change it, including "Something else".
- The chosen tag is stored with the check-in, so History can be filtered by Carrying item and Progress can say honest things like "You have checked in about sleep 6 times this month" — only where the data supports it, no invented patterns.

## Technical notes

- New `check_ins.carrying_tag` (text, nullable) plus `carrying_tag_source` ('inferred' | 'user'), with the existing owner-scoped RLS and grants covering it; a small migration adds both.
- `converse-checkin` already loads `life_experiences` + `custom_focus_areas`; it returns a `carryingTag` chosen from that list (or null) and the flow persists it. User correction writes `carrying_tag_source = 'user'`.
- History and Progress read the column directly; no derived scores.
- `Invitation.tsx` gains a sender branch (`user.id === invite.therapist_user_id`) before the email-mismatch branch.
- `PendingInvitationCard.tsx` is re-laid out; `send-client-invitation` already returns `email_send_failed` (502) — the client will surface it with the copy-link fallback.
- `AppTour.tsx` gets viewport clamping and missing-target skipping; step lists per role reviewed against the routes above.
