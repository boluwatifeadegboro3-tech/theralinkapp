
## Scope for this pass
Bugs + rebuilt therapist onboarding + copy/empty/loading polish + invite email rewrite. Motion, security hardening, Thera memory, and predictive intelligence are explicitly deferred.

---

## 1. Bug fixes (blocking)

**a) Blank white screen when therapist opens a client dashboard**
- Investigate `TherapistClient.tsx` — the recent `is_shared_with_therapist = true` filter on `get_client_checkins_for_therapist` likely returns null for clients with no shared entries and a downstream `.map` crashes. Guard all check-in / assessment / assignment fetches with null-safe defaults and render a proper empty state instead of throwing.
- Wrap the page in an ErrorBoundary that shows a "Something went wrong loading this client" card with retry, so a single fetch failure never blanks the screen.

**b) "Invalid invite or already used" on every click**
- `JoinTherapist.tsx` uses `lookup_invite_token` on mount + `accept_invite_token` on click, but the email link currently points at the accept path directly for some invite types. Audit both `therapist_invite_tokens` (therapist→client) and any client→therapist invite path so the email always deep-links to `/join-therapist?token=…` (lookup only), and the token is only consumed after the user clicks "Accept."
- Add a "This link was already used — open Theralink" fallback state that routes signed-in users straight to the therapist relationship instead of the generic error card in the screenshot.

**c) Unified Add-a-Client (one path, not two tabs)**
- Collapse the "Invite User" / "External Client" toggle in `AddClientDialog.tsx` into a single form: **name + required email + optional note**.
- On submit, a new edge function `invite-or-attach-client` looks up the email in `auth.users`:
  - If a Theralink account exists → create pending `therapist_clients` row + send in-app notification + email.
  - If not → create `external_clients` row + `therapist_invite_tokens` row + send invite email with the join link.
- Same component used from `FirstClientGuide`, empty state, and sidebar so there's only one Add Client surface.

**d) "Open my console" doesn't open the console**
- `TherapistWelcome.tsx` currently `navigate('/therapist')` after an async `markSeen`. On slow networks the update stalls and the click feels dead. Fire navigation immediately, mark-seen in the background (fire-and-forget), and ensure `/therapist` mount doesn't re-redirect back to welcome once `therapist_welcome_seen_at` is set.

**e) Therapist invite email not arriving / lands in Promotions**
- Rewrite the invite as a short, plain, personal-tone template `therapist-client-invite.tsx` (no big buttons, no marketing card, no gradient — just a two-sentence note from the therapist's display name + a plain link + one-line signature). Add List-Unsubscribe and matching From-name.
- Route through the app-emails queue via `send-transactional-email` with idempotency key `client-invite-<token>` so retries + suppression checks apply.
- Verify `SENDER_DOMAIN` is the delegated subdomain and check `email_send_log` for the last attempts. If domain isn't fully verified, surface a clear "email not sent — domain still verifying" state in the dialog instead of a silent success toast.

**f) PWA "Add Theralink to home screen" banner (last image) looks broken**
- Rebuild the install prompt row with proper flex/gap: icon (40px, primary bg) · title + one-line hint (truncate) · dismiss (X) — no wrapping mid-word, no misaligned share icon inline with the text.

---

## 2. Therapist onboarding — single 6-step flow

Rebuild `TherapistApplicationForm.tsx` per your latest spec. Discoverability is an **opt-in toggle inside Step 4**, not a mandatory block.

1. **Basic info** — full name, professional title, email, password, country, languages
2. **Professional details** — profession, qualifications, registration body, registration number, years, specialisations, client age groups
3. **Practice details** — practice setting (private / clinic / org), session types (online / in-person / hybrid), timezone, website (optional)
4. **Get Discovered by Clients** — one toggle: *"Would you like to receive client referrals through Theralink?"*
   - **Yes** → reveal: short bio, profile photo, practice name, pricing (optional), location, availability, insurance (optional), intro video (optional). Prefilled from steps 1–3 wherever possible.
   - **Not now** → skip and continue; a Settings entry lets them enable it later.
5. **Verification** — upload registration certificate + ID → submits for review
6. **Welcome** — dashboard walkthrough entry, invite first client, explore tools

Rules:
- Every field is written **once**; discovery profile reads from the same `profiles` columns already added in the last migration.
- Per-step Zod validation, Next disabled until valid.
- Rename the "Discoverability" surface everywhere to **"Get Discovered by Clients"** with the referral framing.
- Remove the standalone "complete your discoverability profile" nag from the therapist console once onboarding is unified.

---

## 3. Copy / empty states / loading states (main screens only)

Not every string in the app — the following surfaces:

**Client surfaces**
- Bottom nav + CTAs: "Reflect" → *"What's on your mind?"*, "Journal" → *"Put it down"*, "Check in" → *"How are you, really?"*, primary "Continue" → *"Let's begin"*, terminal "Done" → *"You're all set"*.
- Feature intros in Dashboard cards get a one-line "why": Journal → *"A safe place for thoughts you don't want to lose."*, Find a therapist → *"Find someone who understands what you're carrying."*, Reflections → *"Understand what today is trying to tell you."*
- Empty states rewritten on: Journal list, Reflections, Therapist card (not connected), Check-ins history, Notifications, Skill library. Each gives one concrete next action.
- Loading strings on the same screens replaced with contextual lines (*"Preparing today's focus…"*, *"Opening your reflections…"*, *"Understanding what you're carrying…"*).

**Therapist surfaces**
- Dashboard empty states, Recent check-ins empty, Clients list empty, Assignments empty, Session notes empty — all rewritten with next-action guidance.
- Loading: *"Preparing your therapist workspace…"*, *"Building your session summary…"*
- Strip all remaining raw keys visible to users (`make_sense`, `life_experience`, `tag`, internal IDs). Route every tag through `tagLabels.ts` (`formatFeelingTagWithEmoji`) and audit ClientDetailSheet + RecentCheckInsPanel + insights.

**Small delight touches (calm, not gamified)**
- First journal → toast *"✨ Nice start."*
- 7-day streak reached → toast *"🌿 You're building a healthy habit."*
- Today's focus completed → toast *"One small step is still progress."*
- Therapist connection accepted → toast *"You're connected and ready whenever you need support."*

---

## 4. Not in this pass (explicit deferrals)
- Global motion system (framer-motion page transitions, hover/scale, animated icons).
- Thera AI cross-session memory ("Last Tuesday you mentioned…") and predictive prompt personalisation.
- Full security hardening pass (HSTS/CSP/CSRF/session-timeout/rate-limit/audit-log expansion). Existing RLS + AES-at-rest + TLS stay as-is.
- Design-token audit of every screen (spacing / radii / shadow consistency) beyond the onboarding + fixed screens.
- Microinteraction pass (haptics, press animations, success ticks) app-wide.

I'll flag these as follow-ups after this pass lands.

---

## Technical

**Files edited:** `TherapistApplicationForm.tsx` (full rewrite), `TherapistClient.tsx` (null-safety + error boundary), `AddClientDialog.tsx` (unified), `FirstClientGuide.tsx`, `JoinTherapist.tsx` (already-used state), `TherapistWelcome.tsx` (immediate navigate), PWA install banner component, `TherapistDashboardView.tsx` (empty/loading copy), `RecentCheckInsPanel.tsx` (tag labels), Journal/Reflect/CheckIn/TherapistCard pages (copy + empty + loading), `tagLabels.ts` (any missing keys), `registry.ts` (new invite template), settings entry for "Get Discovered by Clients."

**Files created:** `supabase/functions/invite-or-attach-client/index.ts` (unified add-client edge fn), `supabase/functions/_shared/transactional-email-templates/therapist-client-invite.tsx` (plain, deliverable template), `TherapistErrorBoundary.tsx`, one migration if we need a `client_invites` view or an index on `therapist_invite_tokens(email)`.

**Rollout risk:** Onboarding wizard rewrite touches new therapist signups only — existing approved therapists unaffected. Add-client unification changes both entry points at once; I'll keep the old edge function callable for a release to avoid breaking in-flight invite links.
