# TheraLink Intelligence & UX Overhaul — Plan

This is a large scope. I'll deliver it in **4 sequenced phases** so each ships something usable and testable. You can approve the whole plan; I'll implement phase by phase.

---

## Phase 1 — Therapist desktop/tablet sidebar + connected proactive cards

### 1a. Therapist Sidebar on md+ screens
Currently `TherapistLayout.tsx` only renders `TherapistBottomNav` (mobile-style) even on desktop. `TherapistSidebar.tsx` already exists but is unused.

- Wrap `TherapistLayout` in `<SidebarProvider>`.
- Render `<TherapistSidebar>` visible at `md:` and up; hide `<TherapistBottomNav>` at `md:` and up.
- Add `<SidebarTrigger>` in header for collapse/expand.
- Keep mobile behavior identical (bottom nav only).

### 1b. Wire "I've noticed something" → contextual Reflect
Today `TheralinkNoticeCard` sends users to `/journal/new?prompt=...&title=...` — blank editor ignores the insight.

- New route `/reflect/insight/:noticeKey` rendered by new `InsightReflection.tsx`.
- Page receives full notice payload (body, kind, evidence, generated_reason) via router state + fallback lookup from `theralink_notices_surfaced`.
- Layout:
  1. Observation card (the insight text)
  2. "Why this was noticed" (evidence + reason)
  3. 3 guided reflection questions generated per-kind (emotional / moment / positive / consistency / journaling) — deterministic templates seeded by the notice content, no fake AI
  4. Journal editor beneath
  5. Save → writes to `reflections` table with `source='insight'`, `source_ref=noticeKey`, then marks the notice completed (`theralink_notices_dismissed` with reason `completed`)
- Update `TheralinkNoticeCard.ctaFor` positive/journaling/consistency branches to navigate to `/reflect/insight/${notice.key}` with state.

### 1c. Wire "Thera wants to ask you something" → seeded chat
Today "Explore this with Thera" navigates `/thera?seed=<body>` — chat ignores it and shows generic welcome.

- Extend Thera chat page to read `?seed=` and router state `{ seededQuestion, contextPayload }`.
- On mount for a fresh conversation with a seed:
  - Insert an assistant message = the notice question (renders as Thera's first message, not a user echo).
  - Send a hidden system message to the edge function containing: `detected_pattern`, `evidence`, `recent_mood_summary` (last 7 check-ins), `recent_journal_titles` (last 5), `relevant_memory_facts` (top 5 from `user_memory_facts`), `reason_generated`.
- Edge function `chat` accepts new optional `context` block, merges into system prompt.
- If user replies, Thera continues on-topic (no generic intro).

---

## Phase 2 — Shared Context Layer

Create one canonical `buildUserContext(userId, {reason, seedNoticeKey?})` helper (server + client mirror) that returns:
- Wellbeing profile snapshot (see Phase 3)
- Recent mood/stress/sleep trend
- Top memory facts
- Active focus areas
- Recent journal themes
- Origin notice (if any)

Consumed by: `chat` edge function, `InsightReflection`, therapist pre-session digest, "I've noticed something" generator, weekly recap. This is the "same shared context" requirement.

---

## Phase 3 — Wellbeing Intelligence Engine

Extend the existing `user_intelligence_profile` table + `update-intelligence-profile` edge function.

### 3a. Schema
New table `wellbeing_dimensions`:
```
user_id, dimension (enum: anxiety, stress, mood, emotional_regulation,
  confidence, self_esteem, motivation, energy, sleep, social_connection,
  burnout, overthinking, relationships, work_study_stress, recovery,
  coping_usage, reflection_consistency),
status_score (0-100 | null), confidence (0-1),
direction ('improving'|'stable'|'worsening'|null),
evidence jsonb (array of {source, ref, excerpt, weight, at}),
last_updated_at, updated_at
```
With RLS + GRANTs per project rules.

New table `wellbeing_milestones` for the Personal Timeline (Phase 3d).

New table `intervention_outcomes`: {user_id, intervention_key, target_dimension, before_score, after_score, delta, at} — feeds Learning Engine.

### 3b. Analyzer
Rewrite `update-intelligence-profile` to also update `wellbeing_dimensions`:
- Deterministic aggregators per dimension pulling from `check_ins`, `chat_messages` (keyword+embedding), `reflections`, `user_tool_entries`, `skill_practice_log`, sleep-tagged check-ins.
- Only writes a dimension when signal_count ≥ threshold (no invented data). Confidence reflects sample size.
- Runs on check-in save, journal save, chat close, and nightly cron.

### 3c. Action Engine
New table `insight_actions` mapping dimension+direction → suggested next steps (grounding, breathing, thought record, sleep toolkit, boundary exercise, etc.). Rendered on every insight/notice card as one of `Reflect | Talk with Thera | Try exercise | Dismiss`. Never a dead end.

### 3d. Progress & Timeline
- `/progress` page rebuild: per-dimension trend charts with 7d/30d/90d/1y/all-time toggles.
- `/timeline` page: chronological milestones auto-generated from dimension direction changes and completed tracks.

### 3e. Learning Engine
When a user completes an intervention within 48h of an insight, log a `intervention_outcomes` row with delta of the target dimension. Recommendations re-rank by per-user effectiveness.

### 3f. Thera proactivity
New nightly job `generate-proactive-insights` produces `theralink_notices_surfaced` rows only from dimensions with sufficient evidence, using templated messages with real numbers ("'tired' appeared 2× this week vs 9× last week"). Ties into the new Reflect / Chat wiring from Phase 1.

### 3g. Therapist summaries
Edge function `generate-therapist-summary` runs before each therapist opens a client → produces {themes, trends, improvements, challenges, discussion_topics, effective_coping, behavioral_changes}, cached per client per day.

---

## Phase 4 — Loading & polish

### 4a. Global loading system
- Add `<PageSkeleton>` component and per-route skeletons matching final layout (Dashboard, Therapist Dashboard, Progress, Timeline, Journal, Thera chat, Insight Reflection).
- Standardize on `AnimatePresence` fade-in (150ms) once data resolves.
- Route-level `React.Suspense` boundaries with skeleton fallback — no white flash.
- Query cache: keep `staleTime: 60s` on React Query hooks used by dashboards; prefetch on hover for primary nav links.
- Reserve layout dimensions (`min-h`, aspect-ratio wrappers) on all image/chart containers to prevent CLS.

### 4b. Mobile responsiveness audit
Already partly done. Sweep remaining screens listed in this request (Progress, Timeline, InsightReflection, Therapist views) at 320/375/393/430 px, fix any overflow with the existing container tokens and safe-area padding.

---

## Technical Details (for reference)

**Files created**
- `src/pages/InsightReflection.tsx`
- `src/pages/Timeline.tsx`
- `src/components/wellbeing/DimensionCard.tsx`, `DimensionTrendChart.tsx`
- `src/components/skeletons/*` (per route)
- `src/lib/userContext.ts` (shared context builder — client)
- `supabase/functions/_shared/user-context.ts` (mirror — server)
- `supabase/functions/generate-proactive-insights/index.ts`
- `supabase/functions/generate-therapist-summary/index.ts`
- Migrations: `wellbeing_dimensions`, `wellbeing_milestones`, `intervention_outcomes`, `insight_actions` (+ GRANTs + RLS)

**Files edited**
- `src/components/therapist/TherapistLayout.tsx` (sidebar wiring)
- `src/components/dashboard/TheralinkNoticeCard.tsx` (new CTA routes)
- `src/pages/Thera.tsx` + `supabase/functions/chat/index.ts` (seeded chat + context)
- `src/pages/Progress.tsx` (rebuild)
- `supabase/functions/update-intelligence-profile/index.ts` (dimension updates)
- Route registration in `src/App.tsx`

**Non-goals / guardrails**
- No fabricated insights — every dimension update requires ≥ N signals; notices template real counts.
- Client-facing copy stays plain-English, non-alarmist.
- No changes to auth, billing, invitation system (already stabilized in prior turn).

---

## Suggested order of execution

1. **Phase 1** (sidebar + connected notice → reflect/chat) — highest visible impact, ~1 build.
2. **Phase 2** (shared context helper) — enabler.
3. **Phase 3** (intelligence engine, progress, timeline, therapist summaries) — largest.
4. **Phase 4** (loading + responsive polish) — final coat.

Approve to start with Phase 1, or tell me to reorder / drop any piece.
