# Plan: Breath fix + public Find Support page

## 1. Fix Spiralling breath animation

**File:** `src/pages/moments/Spiralling.tsx`

Currently the 4-7-8 breath circle starts only after a "begin" tap (or has timing issues). Make it auto-start on mount the moment the route is opened. Use `requestAnimationFrame` driven from a `startedAt` ref so the phase (`inhale 4s → hold 7s → exhale 8s`) is computed from elapsed time — this is reliable on iOS Safari, where `setInterval` drifts when the tab backgrounds. Circle scale and label both derive from the current phase. Tap-to-add-round still works.

## 2. New public route `/find-support`

**File:** `src/pages/FindSupport.tsx` (new), registered in `src/App.tsx` as a public route (no auth guard, no MobileBottomNav, lazy-loaded).

### Page sections

**Hero** — Cormorant Garamond 48px forest green headline ("Looking for **a therapist?**" with italic on "a therapist"), italic subhead "You don't have to navigate this alone.", intro paragraph (exact copy provided).

**Therapists on Theralink** — 2-col desktop / 1-col mobile grid. Each card:
- Avatar (or sage gradient initials)
- Name (Cormorant) · modality · region
- 2-sentence bio
- Languages chips (only if non-English present)
- Primary "Request a session" button (opens request modal)
- Secondary "View profile" link → `/therapists/:id`

Cream bg, sage borders. Empty state: soft message pointing to UK directories below.

**Other UK directories** — 2x2 grid, four outbound cards (BACP, UKCP, BABCP, HCPC) with `target="_blank" rel="noopener noreferrer"`, exact copy and links provided. Italic footnote about inviting them to Theralink.

**Crisis block** — sage-pale background, prominent (placed above footer, not buried). Three routes: Samaritans `tel:116123`, Shout `sms:85258&body=SHOUT`, 999 `tel:999`. Tap-to-call buttons on mobile.

**Footer disclaimer** — exact copy provided.

### Request-a-session modal
Form: name, email, brief context, preferred times. Submits to a new `session_requests` table → triggers email to therapist via existing `send-transactional-email` function + in-app notification row.

## 3. Therapist discoverability

**Settings UI:** `src/pages/Settings` (or `/settings/profile`) — add a "Discoverability" card with toggle. When turned ON, inline prompt to confirm/write:
- 2-sentence public bio (max 280 chars, validated)
- Region/city
- Modality (chips from existing list)
- Languages

On save → set `discoverable_status = 'pending'` (awaits Sam's approval). Banner shows "Pending review — you'll appear in Find Support once approved."

**Admin moderation:** add a small "Discoverability queue" section in `src/pages/admin` (or Moderator page) listing pending therapists with Approve / Reject buttons.

## 4. Database changes (single migration)

```text
profiles (therapists):
  + discoverable                boolean default false
  + discoverable_status         text default 'none'  -- none|pending|approved|rejected
  + public_bio                  text
  + public_region               text
  + public_modality             text
  + public_languages            text[] default '{}'

session_requests (new):
  id, therapist_user_id, requester_name, requester_email,
  context, preferred_times, status (new|accepted|declined),
  created_at
```

RLS:
- `profiles` public-read view exposing **only** discoverable+approved therapists' public fields (name, avatar, bio, region, modality, languages, id) — no email, no PII.
- `session_requests`: anyone can INSERT (rate-limited via existing limiter); only the target therapist can SELECT/UPDATE their own rows; admins can SELECT all.

## 5. Tech / SEO

- Public route → add `<title>Looking for a therapist? | Theralink</title>`, meta description, canonical.
- No login wall; no client-only hooks above the fold.
- Page registered in `sitemap.xml`.
- Reuse existing forest-green/sage tokens from `index.css` — no new colors.

## 6. Testing walkthrough (after build)

As a logged-out visitor:
1. Open `/find-support` directly — page loads with no auth redirect.
2. Empty state appears (no therapists approved yet) → seed one approved therapist via admin to verify card render.
3. Tap "Request a session" → modal opens, submit form → confirmation toast, therapist receives email.
4. Tap each UK directory card → opens in new tab.
5. Tap Samaritans / Shout / 999 buttons on mobile → native call/SMS prompt.
6. Open `/moments/spiralling` → breath circle starts immediately, cycles 4-7-8 smoothly on iOS Safari.

Confirm shipped once all 6 steps pass.
