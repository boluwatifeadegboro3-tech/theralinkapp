
# Invitation system rebuild + surrounding fixes

This is a large piece of work. I've grouped it into 7 workstreams. All UI fixes are frontend-only; the invitation rebuild also touches the DB and 3 edge functions.

## 1. Invitation & connection system (core rebuild)

**Database (one migration)**

- Consolidate on a single `client_invitations` table as the source of truth. Add missing columns if absent: `token uuid unique`, `short_code text unique` (8-char), `invited_email citext`, `therapist_user_id`, `status` (`pending|accepted|declined|expired|cancelled`), `expires_at` (default `now()+7d`), `accepted_by_user_id`, `accepted_at`, `note`, timestamps.
- Keep legacy `therapist_invite_tokens` readable for old links but stop writing to it. `Invitation.tsx` already falls back via `lookup_invite_token`.
- RPCs (all `SECURITY DEFINER`, `search_path=public`):
  - `verify_client_invitation(_token uuid)` — returns therapist profile + status; never mutates.
  - `accept_client_invitation(_token uuid)` — requires `auth.uid()`, validates status/expiry, does NOT enforce email match when the invite was sent to `""` or a matching-account email; creates `therapist_clients` row idempotently (unique on `therapist_user_id, client_user_id`), marks invite `accepted`. Returns `{ok, error}`.
  - `decline_client_invitation(_token uuid)`.
  - `resolve_invite_short_code(p_code text)` — returns the full token.
  - `get_or_create_invite_token()` / `rotate_invite_token()` — therapist's personal reusable link (already exists, verify).
  - `attach_pending_invite_after_signup(_user_id uuid, _token uuid)` — called from the client on the very first signed-in render if a pending token is present. Handles both new client_invitations and legacy tokens.
- Unique constraint: `unique(therapist_user_id, client_user_id)` on `therapist_clients` to make double-accept a no-op.

**Client-side token persistence (fixes lost-invite bug)**

Central helper `src/lib/invitation.ts` with:
- `storePendingInvite(token)` writes to BOTH `localStorage` and `sessionStorage` under `theralink_pending_invite_token` (localStorage survives OAuth redirect + PWA cold start; sessionStorage covers private-browsing).
- `getPendingInvite()` / `clearPendingInvite()`.
- `consumePendingInvite(userId)` — calls `attach_pending_invite_after_signup`; on success clears storage and returns therapist name for the toast.

Wire `consumePendingInvite` in exactly one place: the `onAuthStateChange('SIGNED_IN')` handler in `src/lib/auth.tsx`, so it fires regardless of auth method (email/password, Google, Apple, magic link, PWA) and regardless of whether the user landed on `/invite/:token`, `/auth`, `/onboarding`, or `/oauth/callback`.

**Route + UI updates**

- `/invite/:token` (`src/pages/Invitation.tsx`): store token via helper on mount, then:
  - Not signed in → "Sign in / Create account" CTA that goes to `/auth?redirect=/invite/{token}?auto=1`.
  - Signed in + email matches → auto-accept via RPC, then redirect to `/my-therapist`.
  - Signed in + email mismatch → show mismatch state + "Use a different account" that signs out and returns here.
  - Legacy token fallback already works — keep it.
- `/join/:token` legacy redirect — keep as-is (already forwards to `/invite/:token`).
- `src/pages/Onboarding.tsx` step 3: keep manual paste as a fallback, but if a pending invite is present, pre-fill and mark connected; skip forward automatically after auth listener attaches. Auto-detection means new users who signed up via link never need to type anything.
- `src/pages/Auth.tsx`: preserve `redirect` param through email confirmation + OAuth; ensure `emailRedirectTo` for signup includes the redirect back. Google/Apple OAuth `redirect_uri` stays `${origin}/oauth/callback` (per platform rules); the callback + auth listener finish the attach.
- `src/pages/OAuthCallback.tsx`: no invite logic needed — the auth listener handles it. Just add a small toast if attach succeeded.

**Edge functions**

- `send-client-invitation`: keep, but always insert into `client_invitations` (never legacy), include short_code in the email, and enqueue an in-app `notifications` row for existing accounts pointing to `/invite/{token}`.
- `invite-or-attach-client`: keep as the "Add a Client" unified endpoint; ensure it returns `{token, shortCode, connectUrl}` and writes only to `client_invitations`.
- `send-client-therapist-invite` (client → therapist): also insert a notification for existing therapist accounts.

**Notifications on connection request (image-related, but part of this flow)**

New edge function `notify-therapist-connection-request` fired when a `client_requests` row is inserted (or reused from an existing similar function). Sends the `therapist-new-connection-request` template email + inserts an in-app notification. Trigger it from the client submission code in `src/pages/TherapistMarketplace.tsx` / wherever the request is created.

**Error handling & recovery**

Explicit UI states in `/invite/:token`: not-found, expired, already-accepted (→ deep link), cancelled, email-mismatch, network error with "Try again". A single retry never consumes the token twice thanks to the idempotent RPCs.

## 2. Admin email on therapist application submission

`notify-admins-therapist-application` already sends emails + in-app notifications. The bug is that it's only invoked from one submit path. Audit call sites: search for `therapist_applications` insert / `submitted_at` update and ensure every finalize path (`TherapistSignup.tsx`, `TherapistOnboarding.tsx`, `BecomeTherapist.tsx`, the resubmit path in `TherapistPending.tsx`) calls it with `{ applicationId }`. Add a small helper `notifyAdminsOfApplication(applicationId)` used by all four.

## 3. Foldable "My Therapist" card on client dashboard (image 3)

`src/components/client/MyTherapistCard.tsx`: wrap the "Working with X" block + safety notice + "View Therapist Dashboard" button in a `Collapsible` (shadcn). Collapsed by default once connected (show only avatar, name, status pill, chevron). Persist open/closed in `localStorage`.

## 4. Show client name + photo on therapist's client detail (image 4)

`src/pages/TherapistClient.tsx` currently shows "YO / Your Therapist". Replace with the actual connected client's `public_display_name` (or `nickname`) and `avatar_url` fetched from the client's `profiles` row via the existing `therapist_clients` join. Fallback initials only when no avatar. Same header pattern used on the therapist Clients list.

## 5. Foldable "Your client invite link" card (image 2)

`src/components/therapist/TherapistInviteLinkCard.tsx`: wrap the body in `Collapsible`, collapsed by default. Header shows the icon, title, and a small "Invite a client" chevron button. State persisted in `localStorage`.

## 6. Move plans to Professional Profile + enforce per-plan limits

- Move the therapist subscription plans UI out of the current standalone page/tab and into `src/pages/TherapistProfilePage.tsx` under a "Plan & billing" section that lists Free / Starter / Pro with the existing `create-therapist-checkout` flow.
- Client limits: read `plan` + `client_limit` from `therapist_subscriptions` via `useTherapistSubscription`. Enforce in two places:
  - Frontend guard in `AddClientDialog.tsx` and `TherapistInviteLinkCard` (disable + upgrade CTA when `activeClientCount >= client_limit`).
  - Server-side check in `invite-or-attach-client` and `send-client-invitation`: count `therapist_clients` where `status='active'` for the therapist, reject with `{error:'client_limit_reached', limit, plan}` when at cap. Existing invites don't count until accepted; pending invites count toward a `pending_limit` = `client_limit` (to prevent flooding).
- Plans: Free = 3, Starter = 10, Pro = unlimited (align with `mem://business/billing-and-pricing-strategy`).

## 7. Testing pass (Playwright, after build)

Scripts under `/tmp/browser/invites/` covering the matrix from the request:
new-therapist→new-client, existing→new, existing→existing, Google, email/password, link-before-signup, link-after-signup, mobile 393px + desktop 1280px. Assert: `therapist_clients` row exists exactly once, invitation status is `accepted`, no route redirects to `/onboarding` for an existing user.

## Technical notes

- Auth listener attach must be idempotent — guard with a ref so it runs at most once per session.
- `attach_pending_invite_after_signup` returns `{status:'accepted'|'already'|'invalid'|'expired'}` so the client can toast appropriately without extra round-trips.
- All new SQL follows the standard structure: CREATE → GRANT (`authenticated`, `service_role`) → ENABLE RLS → CREATE POLICY.
- No changes to `src/integrations/supabase/client.ts`, `types.ts`, or `.env`.

## Deliverables

- 1 migration
- 3 edited edge functions + 1 new (`notify-therapist-connection-request`)
- `src/lib/invitation.ts` (new), `src/lib/auth.tsx` (wire listener)
- Edits to: `Invitation.tsx`, `Onboarding.tsx`, `Auth.tsx`, `OAuthCallback.tsx`, `MyTherapistCard.tsx`, `TherapistInviteLinkCard.tsx`, `TherapistClient.tsx`, `TherapistProfilePage.tsx`, `AddClientDialog.tsx`, `TherapistSignup.tsx` / other app-submit paths
- Playwright verification scripts
