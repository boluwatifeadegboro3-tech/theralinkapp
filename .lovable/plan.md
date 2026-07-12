# Plan

## 1. Client-invites-therapist flow (during signup)

Today the client onboarding only accepts an invite link/code *from* a therapist. If a client is already working with a therapist who isn't on Theralink, there's no path. We'll add a second option on the same "Do you have a therapist invite link?" step.

**UX (client onboarding, Step 3 of 8):**
- Convert the current single-input step into two clearly separated options with tab-style toggles:
  1. **"I have an invite link"** — existing paste-code field (unchanged).
  2. **"Invite my therapist"** — new form: therapist name, therapist email, optional personal note. Button: *Send invitation*.
- Both options remain optional; "Skip" continues to advance the wizard.
- After a successful therapist invite, show inline confirmation ("We'll email {name} an invitation to join Theralink and connect with you.") and auto-advance.

**Backend:**
- New table `public.client_therapist_invites` (client_user_id, therapist_email, therapist_name, note, status pending|sent|accepted|declined, created_at, accepted_at, token). RLS: client can insert/select their own rows; service_role full.
- New edge function `send-therapist-invite`: validates input, inserts row, sends branded email via existing `send-transactional-email` sender (`Theralink <Info@theralinkapp.me>`). Subject: *"{ClientName} has invited you to join Theralink"*. CTA link → `/join-therapist?invite={token}` (existing page — extend it to auto-prefill and, on therapist signup completion, create the connection with the inviting client).
- On therapist signup via that link: mark invite `accepted`, create pending entry in `therapist_client_connections` so the client sees the therapist appear once approved.

**Client-side surfacing after onboarding:**
- Add a "Invite your therapist" entry point in client Settings → Care team so the flow isn't only available at signup.

## 2. Landing hero spacing

Purely presentational. File: `src/components/landing/editorial/EditorialHero.tsx`.

Current: `pt-24 pb-16 md:pt-32 md:pb-20` under a sticky nav → large empty band above the "FOR ME" label.

Changes:
- Section padding → `pt-6 md:pt-10 pb-12 md:pb-16` (≈24px mobile / 40px desktop below nav).
- Reduce label→toggle gap: role tagline `mb-5` → `mb-3`; drop "Tap to switch view" hint bottom margin (`mb-2` → `mb-1`); toggle container `mb-8` → `mb-5`.
- Headline top: unchanged size, but the cumulative reduction lifts it ~80–100px into the first viewport.
- Verify sticky-nav offset still clears (nav has its own height; no overlap because section is no longer negative-margin).
- Mobile: same tokens apply via the `md:` breakpoints above; check at 393×588 (current preview) that headline first line is above the fold.

No typography, color, or component structure changes.

## Files touched

- `src/pages/ClientOnboarding.tsx` (or the existing invite step component — will confirm exact path at build time)
- `src/components/landing/editorial/EditorialHero.tsx`
- `src/pages/JoinTherapist.tsx` (extend to consume `?invite=` token)
- `src/pages/Settings*` (client care team section — add "Invite your therapist" entry)
- New: `supabase/functions/send-therapist-invite/index.ts`
- New migration: `client_therapist_invites` table + RLS + GRANTs
- New: `supabase/functions/_shared/transactional-email-templates/client-invites-therapist.tsx`

## Open question

Should the invited therapist, upon accepting, be **auto-connected** to the client (pending client confirmation), or should the client still have to approve after the therapist signs up? Default assumption: auto-create a **pending** connection visible to both sides, requiring one-tap confirmation from the client — safest for consent.
