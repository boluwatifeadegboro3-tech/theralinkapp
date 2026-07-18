# Phase 1 — Foundational fixes

Three shippable pieces. No new pages beyond `/timeline` (which already exists but is thin). No changes to onboarding, Pulse, or the therapist workspace yet — those are Phases 3–4.

## 1. Reflection linkage + explicit success screen (B1)

**Migration (already run this turn)** — added to `reflections`:
- `notice_key`, `notice_kind`, `insight_body` — which Theralink insight triggered it
- `mood_at_time`, `emotions` — captured from today's most recent check-in at save time
- `check_in_id` — hard link to the related check-in row
- `recovery_delta` — reserved for later outcome scoring
- Two indexes: `(user_id, created_at DESC)` and `(user_id, notice_key)`

**`src/pages/InsightReflection.tsx`** — after a successful save, replace the auto-toast+`navigate(-1)` with a real success screen:

- Green check, timestamp, "Reflection saved".
- Four confirmation lines with icons:
  - Added to your **Between-Session Timeline**
  - Thera will use this to better understand your patterns
  - Visible in your **Progress** and Reflections history
  - "Your therapist will see this in your weekly summary" — only rendered when the user has at least one `therapist_clients` row with `status = 'active'`.
- Two CTAs: **View Timeline** → `/timeline`, **Continue home** → `/dashboard`.

On save the page will also:
- Look up today's latest check-in and persist `mood_at_time`, `emotions`, `check_in_id`.
- Insert into `theralink_notices_dismissed` so the same notice doesn't resurface.
- Fire `fireActivation('first_reflection', …)` and `fireMilestone('first_reflection')`.
- Log an intervention outcome (existing `logInterventionOutcome`).
- Dispatch `theralink:reflection-saved` so any listening surface can refresh.

## 2. Unified `/timeline` (B2)

**`src/pages/Timeline.tsx`** — replace the milestone-only feed with a single Between-Session Timeline that merges six sources in a single reverse-chronological stream, grouped by day (Today / Yesterday / weekday):

| Source | Fields shown |
|---|---|
| `check_ins` | Mood word (Light/Steady/Tender/Heavy), mood + stress numbers, feeling tags, optional reflection text |
| `reflections` | Title, first answer, source insight kind |
| `user_tool_entries` | Tool type (Grounding / Breathing / Thought record …), "Completed" |
| `captured_moments` | Moment type + note |
| `chat_conversations` | Conversation title, links to `/thera` |
| `wellbeing_milestones` | Title, body, dimension |

Filter chips at the top: All · Check-ins · Reflections · Tools · Moments · Thera · Milestones · Positive days · Hard days. Filter state syncs to `?filter=` so links from other surfaces can deep-link into a slice.

Empty state is a real empty state with a CTA to `/check-in`, not a synthetic milestone.

## 3. Activation analytics helper (C5)

**`src/lib/activationAnalytics.ts`** (new) — small one-shot funnel helper that writes to the existing `analytics_events` table with `event_name = "activation:<event>"` and guards duplicates via `localStorage`.

Events tracked in this phase:
- `first_reflection` — fired from `InsightReflection.tsx` after save.

Additional call sites will be wired in Phase 2 when the surrounding surfaces are touched (`first_check_in` in check-in submit, `first_thera_chat` on first user message, `first_moment_used`, `therapist_invite_sent`, `therapist_invite_accepted`, `d1_return`/`d7_return` in the auth bootstrap). Leaving them for Phase 2 avoids scattering unrelated edits into this phase.

## Files touched
```text
supabase migration                 → reflections + indexes  (done this turn)
src/lib/activationAnalytics.ts     → new
src/pages/InsightReflection.tsx    → success screen + linkage on save
src/pages/Timeline.tsx             → unified multi-source feed
```

## Out of scope for Phase 1
- `/history` interactive redesign — Phase 2
- Therapist client summary simplification — Phase 2
- Thera Pulse EMA/EMI scheduler and schema — Phase 3
- First-session insights + interactive demo workspace — Phase 4

Approve to implement, and I'll pause again after these three files land.
