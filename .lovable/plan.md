## Problem

Client onboarding **step 3 of 8** asks: *"Do you have a therapist invite link?"* and calls the `accept_invite_token` RPC when a client pastes one. But **therapists have no UI to generate or copy such a link** — the therapist portal only offers "invite by email" (`AddClientDialog`), which sends an email invite, not a reusable link the therapist can hand to a client in-session, on WhatsApp, on a business card, etc.

The database side is already in place:
- Table `therapist_invite_tokens` (single-use tokens per therapist)
- RPC `accept_invite_token(p_token uuid)` used by onboarding
- Route `/invite/:token` handles the paste flow

Only the therapist-facing UI is missing.

## What to build

### 1. New `TherapistInviteLinkCard` component
Location: `src/components/therapist/TherapistInviteLinkCard.tsx`

Behavior:
- On mount, look up the therapist's most recent unused `therapist_invite_tokens` row. If none exists, insert one (via a small `get_or_create_invite_token` RPC — SECURITY DEFINER, returns the token for `auth.uid()`).
- Display the full shareable URL: `https://theralinkapp.me/invite/<token>` plus a short code (last 8 chars of the token) as a fallback for manual typing.
- Buttons: **Copy link**, **Copy code**, **Share** (uses `navigator.share` when available), and **Generate new link** (invalidates the current one and mints a new token — useful if a link leaks).
- Short helper text: *"Send this to a client. When they sign up and paste it at step 3, you'll be connected automatically."*

### 2. Surface the card in the therapist portal
- Add it to `src/components/therapist/ClientsTab.tsx` at the top of the Clients tab, above the pending/active client lists.
- Add it inside `AddClientDialog.tsx` as a secondary section under the email form (heading: *"Or share your invite link"*) so both flows live together.
- Add it to `FirstClientGuide.tsx` as an additional step so a therapist with zero clients sees it immediately.

### 3. Onboarding step 3 tolerance
`src/pages/Onboarding.tsx` already extracts a token from a pasted URL, but it should also accept the raw code shown on the therapist side. Update the parsing helper to:
- Accept full URLs (`/invite/<uuid>` or `/join/<uuid>`)
- Accept a bare UUID
- Accept the short 8-char code (look up matching token via a `resolve_invite_short_code` RPC that returns the full token if it uniquely matches an unused token)

### 4. Copy consistency
Update the step 3 helper text and the "How do I invite my clients?" landing FAQ answer to mention *"You can also share a personal invite link from your therapist portal — clients paste it at signup and you're connected instantly."*

## Technical section

- Migration: add two small SECURITY DEFINER RPCs — `get_or_create_invite_token()` and `resolve_invite_short_code(p_code text)` — both scoped to `auth.uid()` with the `therapist` role check. No new tables. Grant EXECUTE to `authenticated`.
- The existing `therapist_invite_tokens` RLS policies and `accept_invite_token` RPC stay unchanged.
- No new secrets, no edge functions, no email changes.
- No changes to the email-based `AddClientDialog` flow itself — the link card is additive.

## Out of scope
- Multi-use / expiring / QR-code variants (can be follow-ups).
- Any change to the therapist → therapist referral flow or `client_therapist_invites`.
