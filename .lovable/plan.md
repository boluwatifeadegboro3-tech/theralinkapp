# Next Phase — Shared Intelligence + Proactive Nudges + Check-in Tightening + Thera Polish

Delivered in 4 sequential slices. Each slice is independently shippable so we can pause between them if something needs adjustment.

## Slice 1 — Shared Intelligence Layer (foundation)

One canonical read of "who this user is right now," consumed by every AI surface.

**Backend**
- New edge function `update-intelligence-profile` (idempotent upsert into existing `user_intelligence_profile` table). Aggregates from:
  - `check_ins` (last 30d): avg mood/stress/sleep/energy, trend deltas, dominant `feeling_tags`, streak, last-checked-in-at.
  - `daily_focus.carrying_tags` + `profiles.life_experiences` + `profiles.custom_focus_areas`.
  - `focus_recommendations` (14d): completion rate, most/least-used categories, unused strategies (>10d).
  - `chat_messages` (last 20 assistant/user turns summary counts only — no content stored).
  - `user_memory_facts` (recent salient facts).
  - `spiral_sessions`, `skill_practice_log`, `reflections` (activity signals).
  - `therapist_session_notes` — only summary counts + last date, gated by `therapist_clients.share_notes_with_ai` consent flag; if not set, treated as absent.
- Triggered on: check-in save, carrying update, focus-plan completion, and nightly cron (03:00 UTC).
- Emits a `theralink:intelligence-updated` client event via realtime channel `user_intelligence_profile:<user_id>` for live surfaces to refresh.

**Client**
- New `useUserIntelligence()` hook — single subscription, replaces scattered re-derivation.
- Migrate readers (behind feature flag `useSharedIntel`, on by default in dev):
  - `useTodaysFocus`, `useBestNextStep`, `usePersonalizedGreeting`, `useAIInsights`.
  - `generate-focus-plan` edge function (server-side reader).
  - Thera chat context builder in `supabase/functions/ai-chat`.
  - `pre_session_digests` generator.

**Migration**
- Add missing columns to `user_intelligence_profile` if any of the above aggregates aren't yet represented (verify current 17 cols first). No breaking rename.

## Slice 2 — Check-in → Today's Focus tightening

Make the plan visibly reflect the latest check-in, not just re-rank silently.

- Extend `generate-focus-plan` to read today's most recent `check_ins` row and pass `{ mood, stress, sleep, energy, feeling_tags, note }` to the model.
- If a check-in exists, replace the generic `theme`/`opening_line` with a check-in-specific reflection ("You said stress was 8 this morning — let's soften the edges first").
- On check-in submit in `CheckIn.tsx`, dispatch `theralink:check-in-saved` (already partially wired) AND call `update-intelligence-profile` + `regeneratePlan()`. Confirmed `YourPathTodayCard` already listens.
- Add subtle "Updated from your 9:14am check-in" caption under the theme when a same-day check-in fed the plan.

## Slice 3 — Proactive Nudges

At most one nudge per user per day, via existing `notifications` table.

**Backend**
- New edge function `evaluate-proactive-nudges`.
- Rules (evaluated against `user_intelligence_profile`):
  1. **Sleep decline** — avg sleep dropped ≥1.5 points across last 3 vs prior 7 days.
  2. **Anxiety spike** — anxiety-tag frequency doubled week-over-week.
  3. **Unused strategy in rough patch** — mood <5 for 3+ days AND a previously-used skill hasn't been practiced in 10+ days.
  4. **Reinforce improvement** — mood trend improving ≥1.5 points over 7 days (celebration nudge, capped at 1/week).
  5. **Check-in drift** — no check-in in 4+ days after a 7+ day streak.
- Each nudge writes to `notifications` with `category = 'proactive'`, `dedupe_key = <rule>:<YYYY-MM-DD>` to prevent duplicates.
- Cron: 3× daily (08:00, 13:00, 19:00 user local via UTC approximation — pg_cron entry, one per time bucket).
- Hard cap: one proactive notification per user per calendar day, enforced by `SELECT ... WHERE category = 'proactive' AND created_at::date = today` gate.

**Client**
- No UI changes required — existing `useNotifications` + notification bell render them.
- Add small "Why am I seeing this?" affordance on proactive notifications (expands to show the rule reason).

## Slice 4 — Thera auto-open polish

- Verify `auto=1` flow in `SupportChat.tsx` / `SupportChatContainer.tsx`:
  - When `auto=1` and `ref=focus_complete|opener|nudge`, call new `thera-open-conversation` edge function on mount (once, guarded by ref) that creates an assistant-first message using today's intelligence profile + the ref context.
  - Focus composer after opener lands. No prefill in the composer.
- Openers pull from `user_intelligence_profile` so Thera opens with real context ("I noticed sleep has been lighter this week — want to talk about it?") rather than generic prompts.

## Order & delivery

I'll ship Slice 1 first (unlocks all others), then 2, then 3, then 4. After each slice I'll pause briefly for you to sanity-check on the preview before moving on.

## Files touched (high-level)

- New: `supabase/functions/update-intelligence-profile/index.ts`, `supabase/functions/evaluate-proactive-nudges/index.ts`, `supabase/functions/thera-open-conversation/index.ts`, `src/hooks/useUserIntelligence.ts`.
- Edited: `generate-focus-plan/index.ts`, `ai-chat/index.ts` (context builder), `pre_session_digests` generator, `useTodaysFocus.ts`, `useBestNextStep.ts`, `usePersonalizedGreeting.ts`, `useAIInsights.ts`, `SupportChat.tsx`, `SupportChatContainer.tsx`, `CheckIn.tsx`.
- Migrations: possible additive columns on `user_intelligence_profile`; pg_cron entries for nightly aggregator + proactive nudges cron (via insert tool, not migration, since they contain project-specific URL/key).

Reply "go" to start with Slice 1, or tell me which slice to start with / drop.
