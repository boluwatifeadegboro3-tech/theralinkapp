
## Goal
Implement all five retention pillars across client and therapist sides. Sequenced so each ships independently and compounds with the next.

---

## Pillar 1 — Close the client↔therapist loop

**1a. "Seen by your therapist" receipts**
- New table `shared_item_views` (id, item_type: `check_in|journal|assessment`, item_id, client_id, therapist_id, viewed_at).
- Therapist console: when a client item opens in Command Center, insert a view row (idempotent on item_id+therapist_id).
- Client side: small inline badge on shared check-ins/journal entries — "Seen by [Therapist first name] · 2h ago". Realtime subscribe so badge appears without refresh.

**1b. Therapist → client nudges (Personal Suggestions)**
- Reuse existing `homework_assignments` infra but add `suggestion_type: 'companion'|'skill'|'journal_prompt'|'track'` and `personal_note` (max 280 chars).
- Therapist Command Center: "Suggest…" button on each client row → modal picks Companion/skill/prompt + optional note.
- Client dashboard: new `TherapistSuggestionCard` above Start Here. "Sarah suggested this for you" with note, CTA opens the resource, "Mark as done" writes to `user_tool_entries` and notifies therapist.

**1c. Session continuity card**
- Edge function `generate-session-continuity` runs 24h before scheduled session (pg_cron polling `video_sessions`).
- Pulls: last session date, top 3 themes from check-ins/journal since, mood arc, completed suggestions.
- Renders matching cards on both `Dashboard` (client) and client detail view (therapist) 24h before the session, dismissable post-session.

---

## Pillar 2 — Client habit architecture

**2a. Evening Ritual as a habit**
- Add `evening_ritual_streak` to `profiles` (or derive from `user_tool_entries` tagged `evening_ritual`).
- New push notification job at user's chosen evening time (default 21:00 local) — reuses `usePushNotifications` infra.
- Dashboard widget shows ritual streak separately from check-in streak (two small chips, not competing).

**2b. "Two-minute mode" everywhere**
- Add `quickVariant?: { durationSec: number; steps: string[] }` to companion/tool metadata.
- Each tool/companion page gets a "2-min version" toggle in header — collapses content to the quick variant.
- Dashboard "I have 2 minutes" chip filters Between-Session grid to quick variants only.

**2c. Day-14 re-onboarding**
- `useDay14Recheck()` hook: if `profile.created_at` is between day 13 and day 16 and `focus_recheck_completed_at` is null, show a one-screen modal asking "What's shifted in the last two weeks?" — re-runs focus area selection, writes `focus_recheck_completed_at`.

---

## Pillar 3 — Therapist retention

**3a. Time-saved dashboard**
- New `time_saved_events` table (therapist_id, source: `note_draft|digest_read|assessment_autoscored|suggestion_sent`, seconds_saved, created_at).
- Each existing flow (draft-session-note, generate-pre-session-digest, assessment scoring) inserts an event with a calibrated `seconds_saved` constant.
- Therapist Command Center header gets a `TimeSavedBadge` — "≈3.2 hrs saved this week" with weekly tooltip breakdown.

**3b. Caseload Health as default therapist home**
- New `CaseloadHealthView` becomes default view in `Therapist.tsx` (current Command Center becomes secondary tab).
- Three columns: **Stable** (green), **Needs a nudge** (yellow — no activity 5–10 days), **At risk** (red — deterioration flag or risk language).
- Each card: client name, last activity, one-click actions: Suggest · Message · Open profile.

**3c. Therapist referral loop**
- New `therapist_referrals` table (referrer_id, invite_code, invitee_email, status, redeemed_at).
- Therapist Settings → "Refer a colleague" generates code + share link `/join-therapist?ref=XXX`.
- On invitee signup as therapist, both get one month credit applied via `stripe--update_subscription` (trial extension).

---

## Pillar 4 — Trust & safety visibility

**4a. "Your data" affordance**
- Reusable `<DataPrivacyHint />` micro-component (lock icon + "Encrypted · private · not used for AI training").
- Mount on: Journal compose, AI chat input, assessment intros, voice capture.

**4b. Persistent "Not okay right now?" header link**
- Add a quiet text link in `DashboardHeader` (next to bell): "Not okay right now?" → `/get-help`.
- Hidden on therapist routes.

---

## Pillar 5 — Weekly "Between Sessions" recap (build first — biggest single-feature impact)

**5a. Generation**
- Edge function `generate-weekly-recap` (pg_cron Sundays 18:00 local using user timezone batching).
- Pulls 7-day window: mood arc, check-in count, skills practiced, top journal theme (via Lovable AI Gemini Flash), one insight ("You felt calmer on days you did the breath skill").
- Persists to new `weekly_recaps` table (client_id, week_start, payload jsonb, therapist_summary text).

**5b. Delivery**
- Client: email via existing transactional pipeline (`weekly-recap` template) + in-app `WeeklyRecapCard` on dashboard Mon–Wed.
- Therapist: mirror version appears in client profile under new "This Week" tab. Optional digest email — opt-in in therapist settings.

---

## Technical notes

**New tables (one migration):**
- `shared_item_views`, `time_saved_events`, `therapist_referrals`, `weekly_recaps`
- Each with proper GRANTs + RLS (client reads own, therapist reads connected-clients only via existing `therapist_clients` join, service_role full).
- Extend `homework_assignments` with `suggestion_type`, `personal_note` columns (nullable, backward-compatible).
- Add `focus_recheck_completed_at`, `evening_ritual_time` to `profiles`.

**New edge functions:**
- `generate-session-continuity` (cron, hourly)
- `generate-weekly-recap` (cron, hourly Sunday window)

**New components:**
- `TherapistSuggestionCard`, `SessionContinuityCard`, `EveningRitualStreak`, `QuickModeToggle`, `Day14RecheckModal`, `TimeSavedBadge`, `CaseloadHealthView`, `DataPrivacyHint`, `WeeklyRecapCard`, `SeenByTherapistBadge`.

**New hooks:**
- `useSharedItemViews`, `useTherapistSuggestions`, `useEveningRitualStreak`, `useDay14Recheck`, `useTimeSaved`, `useCaseloadHealth`, `useWeeklyRecap`.

**Out of scope (this pass):**
- i18n translations for new strings (English-first, key parity test left for follow-up).
- Push notification preference UI changes beyond evening ritual time.
- Stripe credit automation beyond `update_subscription` call (no new billing UI).

---

## Suggested build order
1. **Pillar 5** (Weekly Recap) — highest single-feature impact, mostly additive.
2. **Pillar 1** (loop) — receipts → suggestions → continuity card.
3. **Pillar 3** (therapist retention) — caseload health view + time-saved.
4. **Pillar 2** (habit) — evening ritual streak → 2-min mode → day-14 recheck.
5. **Pillar 4** (trust polish) — small surface changes.

Ship in this order so each release stands alone if we need to pause.
