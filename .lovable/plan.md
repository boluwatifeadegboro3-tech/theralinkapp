## Phase 3 — Sequential slot regeneration

**Goal:** When a user completes one focus step (Right now / Later today / Tonight), the *remaining* steps re-shape based on what they just did, without touching the completed step or the header.

### Data
Add two columns to `daily_focus` (migration):
- `completions jsonb not null default '[]'::jsonb` — array of `{ slot: "right_now"|"later_today"|"tonight", tool_used: string, completed_at: timestamptz, note?: string }`
- `carry_context jsonb not null default '{}'::jsonb` — rolling 7-day signals snapshot used to prompt the model (populated by Phase 5).

Grants + RLS: existing `daily_focus` policies already scope by `user_id`; no policy change needed.

### Edge function changes (`generate-todays-focus`)
Accept new body fields:
- `completed_slots: Array<{ slot, tool_used, note? }>`
- `preserve_completed: boolean` (default true)

Flow:
1. Load existing row (already does this).
2. Append any newly-passed completions to `completions`.
3. When regenerating, only ask the model for steps whose slot is NOT in `completions`. Prompt gets a new section: `ALREADY DONE TODAY: <slot> → <tool_used> (<note>)`.
4. Merge: keep completed steps from `existing.steps` verbatim, splice new instructions into the empty slots. Header (`theme`, `opening_line`) preserved when `preserve_header=true`.

### Client
- `useTodaysDailyFocus` gets a new `completeStep({ slot, tool_used, note? })` that:
  1. Optimistically updates local cache (marks slot done).
  2. Calls `generate-todays-focus` with `completed_slots: [...]` and `preserve_completed: true, preserve_header: true, silent: true`.
- `YourPathTodayCard.markComplete` calls `completeStep(...)` instead of the current localStorage-only set. Completed state now sourced from `focus.completions` (localStorage retained as offline fallback).
- Cross-fade already in place via `AnimatePresence` — just re-keys on `steps[idx].instruction`.

## Phase 5 — Cross-day continuity graph

**Goal:** Today's Focus is aware of the last ~72h of signals so it feels like one thread, not a fresh start each morning.

### Signal assembler (edge-side helper)
New helper in the function (no new table) — assembles `carry_context`:
- Last 3 days of `check_ins` (mood, stress, feeling_tags, one_sentence).
- Last 3 days of `daily_focus.completions` (which slots were completed, tools used).
- Last 3 days of `journal_entries` (titles only, no bodies for privacy) via count + latest snippet ≤ 120 chars.
- Last reflection (`post_checkin_reflection` or `reflections` — whichever exists).
- Yesterday's `daily_focus.steps` + whether tonight was completed.

Stored on today's `daily_focus.carry_context` for observability + client display.

### Prompt update
Add a `CROSS-DAY CONTEXT` block. Model instruction: reference yesterday's incomplete tonight step ("You didn't get to X last night — try Y instead") when relevant; otherwise stay silent about it. Keep tone calm, plain.

### Client
- `YourPathTodayCard` shows a subtle single-line continuity chip *only when* `carry_context.continuity_note` is present (model-populated field ≤ 90 chars). E.g. *"Picking up where last night left off."* Placed under `opening_line`.
- No new routes, no new components.

### Non-goals
- No new tables, no realtime channel work (existing event bus + `useTodaysDailyFocus` polling covers it).
- No journal-body ingestion — privacy-preserving titles/snippets only.

## Technical section

Migration:
```sql
alter table public.daily_focus
  add column if not exists completions jsonb not null default '[]'::jsonb,
  add column if not exists carry_context jsonb not null default '{}'::jsonb;
```
No new grants (columns inherit table grants).

Files touched:
- `supabase/migrations/<ts>_daily_focus_sequential.sql` (new)
- `supabase/functions/generate-todays-focus/index.ts` (accept `completed_slots`, `preserve_completed`; assemble `carry_context`; merge steps)
- `src/hooks/useTodaysDailyFocus.ts` (add `completeStep`; expose `completions`)
- `src/components/dashboard/YourPathTodayCard.tsx` (call `completeStep`; source completed from row; render `continuity_note`)

Fallback: if the model returns fewer steps than expected slots, keep whatever it returned and pad missing slots from the existing row so the card never renders a hole.
