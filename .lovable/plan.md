## Goal

One pass over all codeable items from the message. Operational items (Zoom calls, manual 2h replies, calling the 8 stuck therapists) are excluded — the dashboard will surface who they are.

---

## A. Founder dashboard (`/founder`) — strip to 4 things

Rewrite `src/pages/Founder.tsx` to a plain, scannable layout. Reuse the existing `founder_dashboard_data()` RPC (no new SQL).

1. **Big number** — top of page: "Active users this week" = signed up **and** onboarding complete **and** ≥1 action in the last 7 days. Add to RPC as `headline.active_users_7d`. Single number, no decoration.
2. **Funnel** — horizontal bar list with drop‑off counts and % from prior step. Six stages:
   ```text
   Signed up → Onboarded → Invited a client → Client accepted →
   Client checked in → Therapist viewed digest
   ```
   Each step renders `count`, `−Δ from previous`, `% retained`.
3. **Therapist table** — sortable columns: status pill (Active / Stuck / Cold), name, signup date, onboarded (✓/—), clients invited, last activity. Click column header to sort.
4. **Client table** — sortable columns: status pill, name, assigned therapist, onboarded, total check‑ins, last check‑in.

Remove: summary stat grid, "live data" caption, anything else. Sticky header on each table. Status colours stay (Active forest / Stuck amber / Cold terracotta).

### RPC change
Migration to recreate `founder_dashboard_data()` adding `active_users_7d` and `digests_viewed_this_week` already exists; just add the missing 6th funnel step (`therapist_viewed_digest`) using `feature_usage` / `digest_view` rows, and `active_users_7d` joining check‑ins, tool entries, journal, sessions in the last 7d.

---

## B. Therapist onboarding — invite as last screen

`src/pages/TherapistIntake.tsx` currently ends on a completion screen. Replace the final screen with `<InviteFirstClientStep />`:

- Headline: "Add your first client. Takes 30 seconds."
- One email input + optional first name + note (reuse `FirstClientGuide` body).
- Primary: **Send invite** → calls existing therapist‑invite path, then routes to `/therapist`.
- Secondary text link: **Skip for now** → sets `profiles.dismissed_first_client_prompt = false` (so dashboard nudge still appears) and routes to `/therapist`.

Mark `onboarding_completed = true` either way (sending the invite doesn't block completion).

Remove the auto‑opening `FirstClientGuide` modal from `src/pages/Therapist.tsx` (now redundant) but keep the `TherapistEmptyState` card on the dashboard for therapists who skipped.

---

## C. Demo client (interactive playground)

New migration adds `profiles.has_demo_client boolean default false`. New table `demo_client_state` is NOT needed — the demo lives entirely as real rows owned by the therapist, flagged so they're filterable.

1. Add `is_demo` columns to: `therapist_clients`, `check_ins`, `session_notes`, `therapist_client_messages`, `therapist_client_video_sessions`.
2. New RPC `seed_demo_client(therapist_id uuid)`:
   - Inserts an `external_clients` row "Alex Rivera (Demo)" linked to the therapist with `is_demo = true`.
   - Inserts 5 mock check‑ins across the last 7 days with varied mood, one with a risk‑flag‑adjacent reflection.
   - Inserts 1 draft SOAP note and 1 upcoming video session next week.
   - Inserts a couple of inbound chat messages.
   - Sets `profiles.has_demo_client = true`.
3. Called automatically once on first therapist dashboard load when `has_demo_client = false`.
4. UI: every demo row gets a small "Sample" chip. Therapist can fully interact — write notes, reply, schedule — all writes are scoped to demo rows.
5. **Dismiss demo** button in the demo client's detail panel → deletes all demo rows for that therapist; flag stays true so we don't re‑seed.

---

## D. Empty‑state card (already exists)

`TherapistEmptyState` renders when therapist has 0 non‑demo clients. Leave as is, but show it **alongside** the demo client (not instead of) so the demo gives them something to click while the CTA stays prominent.

---

## E. Lifecycle emails (branded but warm)

Three new transactional templates in `_shared/transactional-email-templates/`:

| Template | Trigger | Body |
|---|---|---|
| `therapist-walkthrough-offer` | 24h after signup, if logged in but no client invited | Founder‑signed, offers a 10‑min walkthrough call, single CTA |
| `therapist-stuck-checkin` | 7 days after signup, if no client invited | "What got in the way?" — reply‑to founder address |
| `therapist-digest-ready` | Morning of a scheduled session (cron 07:00 UTC, ±client TZ) | "Your digest for [client] is ready" + deep link to that client's pre‑session digest |

New edge function `therapist-lifecycle-emails` run by `pg_cron` every 30 min. Dedupes via `email_send_log` on `(template_name, recipient_email, scheduled_for_key)`.

For clients (already partly built — extend):
- **Invite email**: change `from` display name to therapist's name (`"<Therapist Name> via TheraLink" <info@theralinkapp.me>`). Keep verified domain.
- **24h reminder** if invited client hasn't checked in: "Your space is ready when you are." (reuses existing re‑engagement edge function — add new template variant).

---

## F. Client onboarding & first‑run

`src/pages/Onboarding.tsx`:
- If user arrived via invite token (`profile.invited_by_therapist_id` present), reorder steps: **Step 1 becomes "How are you feeling right now?"** — a single mood slider (1–10) that writes a check‑in immediately, no other fields. All other steps become optional (skippable buttons added).
- Add a `preferred_nudge_time` step (morning / lunchtime / evening / off) → stored on `profiles.preferred_nudge_time`. Used by `send-checkin-reminder` cron.
- All optional fields get explicit "Skip" buttons. Eligibility consent remains required.

`src/pages/Dashboard.tsx`:
- After 3 check‑ins in the last 7 days, show a one‑line progress strip: "You've checked in 3 times this week." (replaces the daily quote band that day).
- Add the therapist's avatar + name to `HeroGreeting` when `myTherapist` exists.

`EmergencyRegulationButton` floating variant — audit and ensure it renders on every authenticated route (Dashboard, Journal, Tools, Activity, Profile, Settings, AI Chat). Currently mounted in Dashboard only per the file shown; lift to `App.tsx` inside an `<AuthedShell>` wrapper.

---

## G. Signup routing bug

Audit the post‑auth redirect chain end‑to‑end:

```text
/auth → (session created) → /role-select (if no intent_role)
       → /onboarding (client) | /therapist-intake (therapist)
       → /dashboard | /therapist
```

Known fragile points:
- `intent_role` lives in both `localStorage` and `profiles.intent_role`; race on first profile fetch can drop the user on `/dashboard` before role is known.
- Therapist with pending application currently lands on `/dashboard` first, then bounces to `/therapist-pending`.

Fix: centralise routing in `src/lib/auth.tsx` — a single `resolvePostAuthRoute(profile, application)` helper used by both `Auth.tsx` and `Dashboard.tsx`. Add a Playwright/Vitest test simulating a fresh therapist signup and a fresh client signup hitting the right destination on first paint.

---

## H. Quiet Mode

`QuietModeCard` already exists in `src/components/therapist/`. Wire it to a real `profiles.quiet_mode` boolean (migration), gate push notifications and session reminders by it on the cron side, and surface a toggle in therapist Settings.

---

## Out of scope (operational, not code)
- Calling the 8 stuck therapists on Zoom this week
- Manually replying to signups within 2 hours
- "Tell every stuck therapist Quiet Mode is live" — once Quiet Mode ships, the 7‑day stuck email can mention it.

---

## Technical details

- **Migrations**: one combined migration for `active_users_7d` RPC update, `is_demo` columns + `seed_demo_client`, `profiles.has_demo_client`, `profiles.preferred_nudge_time`, `profiles.quiet_mode`.
- **Edge functions**: new `therapist-lifecycle-emails` + `seed-demo-client` (callable from client); extend `send-checkin-reminder` to honour `preferred_nudge_time` and `quiet_mode`.
- **Email templates**: 3 new therapist templates + 1 new client variant; all use the existing branded layout with a warmer copy register and a founder signature block.
- **Files touched**: `Founder.tsx`, `TherapistIntake.tsx`, `Therapist.tsx`, `Onboarding.tsx`, `Dashboard.tsx`, `App.tsx`, `lib/auth.tsx`, plus new `FounderFunnel.tsx`, `FounderTable.tsx`, `InviteFirstClientStep.tsx`, `DemoClientChip.tsx`.

---

## Suggested implementation order

1. Founder dashboard rewrite + RPC update (independent, ships value immediately)
2. Signup‑routing fix (unblocks everything else)
3. Therapist onboarding final step + demo client seeding
4. Client onboarding reorder + nudge‑time + progress strip
5. Lifecycle emails + Quiet Mode toggle
6. Emergency button lift to global shell
