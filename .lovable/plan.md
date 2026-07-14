# Today's Focus polish + Thera auto-start + Shared Intelligence Layer

Two tracks: (A) small UX fixes the user called out, and (B) an intelligence layer that connects existing features without redesigning any UI.

---

## A. Immediate UX changes

### 1. Today's Focus — remove Skip and Save

`src/components/dashboard/YourPathTodayCard.tsx`
- Remove Skip and Save buttons from every slot. Keep only "Done".
- Completion counter still reads `X/4 done`.
- Hook stays as-is (`skip`/`save` remain in `useFocusActionPlan` but become unused — no removal to avoid regressions elsewhere).

### 2. Today's Focus — centre on the check-in when one exists

`supabase/functions/generate-focus-plan/index.ts` + `YourPathTodayCard.tsx`
- Edge function already reads `daily_focus.carrying_tags`. Extend it to also read the **latest check-in for today** (`check_ins` where `created_at::date = today`) and pass `{ mood, stress, sleep, energy, feeling_tags, note }` into the scoring/prompt context.
- Card header: when today's check-in exists, replace the generic theme line with a short reflection of the check-in ("You checked in feeling **{primary_tag}**, mood {mood}/10"). If no check-in, keep current copy.
- Scoring engine gives higher weight to `focus_action_library` rows whose `triggers` intersect the check-in `feeling_tags` and whose `category` matches the dominant signal (low mood → grounding/self-compassion; high stress → regulation; low sleep → wind-down; low energy → gentle activation).
- On check-in submit, call `regeneratePlan()` so Today's Focus adapts immediately (add a hook subscription in `Dashboard.tsx` that watches the check-in query and triggers regeneration when a new row appears for today).

### 3. Today's Focus — "Share how you feel" after completion

`YourPathTodayCard.tsx`
- When `completedCount === 4`, replace the slot grid footer with a small completion state:
  - Line: "Nicely done. Want to share how you feel now?"
  - Two buttons: **Talk to Thera** and **Talk to your therapist**.
- Routing:
  - Thera → `/support-chat?source=focus_complete&auto=1` (auto-start; see §4).
  - Therapist → look up assignment via existing `useTherapistClientChat` / `therapist_clients` (client_id = user). If a therapist is linked → `/messages?therapist={id}` (or the existing chat drawer route already used elsewhere). If no therapist → `/therapist-marketplace` (existing "find a therapist" page).
- A tiny helper `useLinkedTherapist()` returns `{ therapistId | null }` so the button can branch synchronously.

### 4. Thera opener — auto-start the conversation on click

`src/components/dashboard/TheraOpenerCard.tsx` + `src/pages/SupportChat.tsx` + `src/components/support/SupportChatContainer.tsx`
- The opener already navigates with `?prompt=<question>&source=thera_opener`. Change intent: **Thera speaks first**, the user doesn't have to send anything.
- Add `?auto=1` (also used by Focus completion above). On `SupportChat` mount, when `auto=1` is present:
  - Do **not** prefill the composer.
  - Insert an assistant-authored opener message immediately into the conversation, seeded from the `prompt` param (which is the fact-grounded question Thera wanted to ask). This is a real assistant turn, persisted, so follow-ups have context.
  - Focus the composer so the user can reply.
- Implementation detail: call a new edge function `thera-open-conversation` with `{ seed_question, source }`. It creates/loads today's conversation, appends an assistant message (short, warm, grounded in the seed question and the user's memory facts), returns the conversation id + message. Container hydrates and renders. No streaming needed for the opener; keep it a single completion.

---

## B. Shared Intelligence Layer (no UI redesign)

Goal: one place that fuses signals across features so every surface can ask "what does the user need right now?" and get a consistent answer.

### B1. `user_intelligence_profile` — already exists (17 cols)

Treat this row as the canonical rolling state per user. Add a nightly + on-event updater instead of scattered ad-hoc reads.

New edge function `update-intelligence-profile` (invoked from write paths + a `pg_cron` nightly job):
- Aggregates from: `check_ins` (7/30d mood, stress, sleep, energy trends + tag frequencies), `daily_focus.carrying_tags`, `focus_recommendations` (completion rate per category → "what works"), `chat_messages` (recent themes via existing memory extraction), `user_memory_facts` (importance-weighted active themes), `spiral_sessions` (crisis frequency), `skill_practice_log` (favourite coping strategies), `reflections`, `journal` entries, `clinical_assessments` (PHQ-9/GAD-7 deltas), `therapist_session_notes` (only where user has consented).
- Writes a compact JSON blob: `{ state: {mood_trend, stress_trend, sleep_trend, energy_trend}, carrying: [...], active_themes: [...], what_helps: [...], what_stopped_helping: [...], risk_level, last_crisis_at, engagement: {streak, last_active}, likely_needs_next: [...] }`.
- Trigger paths: check-in insert, journal insert, focus completion, spiral session close, chat message insert (debounced), assessment submit.

### B2. Shared reader — `useUserIntelligence()` hook + `getUserIntelligence()` server helper

- Client hook wraps a single query to `user_intelligence_profile`; cached; auto-invalidates on the trigger events above.
- Server helper (shared in `supabase/functions/_shared/intelligence.ts`) returns the same blob for edge functions.
- Replaces scattered re-derivation currently done in `useTodaysFocus`, `useBestNextStep`, `usePersonalizedGreeting`, `useAIInsights`, `generate-focus-plan`, `extract-memory-facts`, Thera chat context builder.

### B3. Wire consumers to the shared layer (no visual change)

- `generate-focus-plan`: uses `getUserIntelligence()` for scoring instead of only `carrying_tags` + today's check-in.
- Thera chat system prompt builder: prepend a compact "what we know about this user right now" block from the profile + top `user_memory_facts`. Thera can then reference previous themes naturally without any UI change.
- `useAIInsights`, therapist `command-center` dashboards, `pre_session_digests`: read from the same profile so client and therapist views are consistent.
- `usePersonalizedGreeting` / `useBestNextStep`: read `state` + `likely_needs_next` to pick greeting/CTA without re-querying raw tables.

### B4. Therapist side (consent-gated, existing UI only)

- Extend the existing `pre-session-digest` edge function (cron already running hourly) to pull from the intelligence profile: emotional trends, recurring concerns, progress, setbacks, coping patterns, engagement, suggested discussion topics.
- Extend `useTheraDiscoveries` / therapist dashboard queries to include `what_helps` / `what_stopped_helping` fields where relevant. Same tables and components — richer content only.
- Respect the existing consent flag on `therapist_clients` (share_progress). Never surface user data to a therapist without it.

### B5. Proactive nudges (uses existing notifications, no new surfaces)

Add a lightweight edge function `evaluate-proactive-nudges` (cron, 3x/day):
- Reads intelligence profile. Emits at most one nudge/day via existing `notifications` table when a rule fires:
  - Sleep declined 3+ days → suggest evening ritual.
  - Anxiety tag frequency doubled week-over-week → suggest grounding skill.
  - A previously effective coping strategy hasn't been used in 10 days during a rough patch → suggest revisiting it.
  - Improvement worth reinforcing (mood +2 sustained 5 days) → celebratory nudge.
- No new UI. Notifications appear in the existing bell.

---

## Files touched

**Track A**
- `src/components/dashboard/YourPathTodayCard.tsx` — remove Skip/Save, add check-in header line, add completion CTA row.
- `src/components/dashboard/TheraOpenerCard.tsx` — append `&auto=1` to chat href.
- `src/pages/SupportChat.tsx` / `src/components/support/SupportChatContainer.tsx` — read `auto=1`, call opener endpoint, insert assistant seed message.
- `src/hooks/useFocusActionPlan.ts` — expose `regeneratePlan` trigger already added; add `useLinkedTherapist()` (new tiny hook, or reuse existing therapist assignment hook).
- `src/pages/Dashboard.tsx` — subscribe to today's check-in and call `regeneratePlan()` on new check-in.
- `supabase/functions/generate-focus-plan/index.ts` — pull today's check-in, use in scoring/copy.
- `supabase/functions/thera-open-conversation/index.ts` — **new**, creates assistant-first opener message.

**Track B**
- `supabase/functions/update-intelligence-profile/index.ts` — **new**.
- `supabase/functions/_shared/intelligence.ts` — **new** shared reader.
- `supabase/functions/evaluate-proactive-nudges/index.ts` — **new**.
- Cron entries in `supabase/config.toml` for nightly profile rebuild + 3x/day nudge evaluation.
- Trigger calls added to: check-in submit path, journal submit, focus completion (`useFocusActionPlan.complete`), spiral close, assessment submit, chat message insert.
- `src/hooks/useUserIntelligence.ts` — **new** client reader.
- Consumers updated to read from the shared layer: `useTodaysFocus`, `useBestNextStep`, `usePersonalizedGreeting`, `useAIInsights`, Thera chat context builder, `pre-session-digest`.

## Out of scope

- No visual redesign of any existing screen.
- No changes to onboarding, tracks, circles, billing, or therapist marketplace UI.
- No new tables — `user_intelligence_profile`, `user_memory_facts`, `focus_recommendations`, `check_ins`, `notifications` already exist.
- No removal of `skip`/`save` from `useFocusActionPlan` (kept for other callers; only removed from Today's Focus UI).
