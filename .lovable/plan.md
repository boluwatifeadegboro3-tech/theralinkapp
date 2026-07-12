# Rebuild Today's Focus

Today's Focus already exists (edge function `generate-todays-focus`, hook `useTodaysDailyFocus`, card `YourPathTodayCard`). This rewrites the *logic* — what it reads, how it decides, what it outputs, and how it renders — to satisfy the seven rules.

No schema changes needed: `daily_focus` already stores `theme`, `opening_line`, `steps`, `completions`, `carry_context`. Existing 7‑day history query is already in place; the change is in prompt, deterministic post‑processing, and card display.

---

## 1. Edge function `generate-todays-focus` — rewrite the brain

**Yesterday signal (Rule 1 + 4)**
- Query the single most recent `check_ins` row (any age, not just 24h) and derive `yesterday_mood_int` when its calendar day is `today − 1` in the user's local date.
- Compute 7‑day pattern: mood trend (declining ≥5d / improving ≥5d), checked‑in‑every‑day, no‑checkin‑in‑3d.
- Feed a new `yesterday_signal` block into the prompt: `{ tier: 'low'|'mid'|'good'|'none', pattern: 'declining'|'improving'|'consistent'|'absent'|null }`.

**Opening‑line contract (Rule 1)**
- Prompt lists the exact banks from the user's message for low/mid/good and the life_context fallback.
- The model must pick or lightly vary one, never invent a generic one.
- Server-side validator: if `yesterday_signal.tier !== 'none'` and the opening line does not reference yesterday/this week/pattern (regex on `yesterday|this week|last few|something shifted|carried|steady`), **retry once**, then deterministically prepend the matching bank line.
- Keep existing banned patterns; extend with the "has been part of" family already covered.

**Every step routes to a real tool (Rule 2)**
- Restrict `tool` enum to `journal | breathe | ground | reflect | thera_ai | ritual | moment`. Remove `none` from acceptable outputs (still tolerated in validator, then re-mapped).
- Server post‑processing: after `validateFocus`, for each step run a coercion pass (already exists on the client — move canonical logic to the function and keep client one as a defense):
  - `none` → coerce by verbs in instruction to `journal`/`breathe`/`ground`/`reflect`/`thera_ai`/`ritual`.
  - If still `none`, rewrite the step from a small deterministic bank tied to life_context + slot.
- Route map is authoritative on both client and server; add a single shared constant duplicated (edge functions can't import from `src/`).

**7‑day no‑repeat (Rule 3)**
- Existing history query is fine. Strengthen diversity rule text with the exact wording from the user's brief.
- Post‑validation enforcement: reject if
  - `theme` (case-insensitive) matches any of last 3 days, OR
  - `steps.map(tool)` equals yesterday's tool triple, OR
  - `opening_line` normalised (lowercase, punctuation stripped) matches any of last 3, OR
  - any `instruction` normalised matches any instruction from last 7.
- On rejection, retry once with the specific violation quoted. If it still fails, deterministically mutate: swap the offending step from a bank keyed to `(life_context, slot, tool)` that isn't in the last‑7 set.

**Pattern lines (Rule 4)**
- Add `pattern_line_hint` to context so model can weave into opening or a new `pattern_line` field.
- No‑checkin ≥3d: force pattern signal to `null` and never mention absence.

**Energy‑matched steps (Rule 5)**
- Compute `energy_tier` from `avgMood` over last 3 days: `low` (<4), `stable` (4–7), `good` (>7 for 3+ days), `unknown`.
- Prompt receives `energy_tier` with explicit rules:
  - low → micro instructions, ≤12 words, no multi‑step; single verb; prefer `breathe`/`ground`/1‑word journal.
  - stable → current behaviour, ≤22 words.
  - good → may surface an unreached Moment; ≤22 words; slightly expansive verbs.
  - unknown → treat as low.
- Server enforces word cap per tier; if a step exceeds it, retry once, then truncate/replace from bank.

**Win acknowledgement (Rule 6)**
- Compute `completed_days_streak`: consecutive prior days (up to 7) where all three completions exist in `daily_focus`.
- If `streak ≥ 5`, append (once) `"You've been showing up for yourself this week. That matters more than it sounds."` to `opening_line`.
- If yesterday's row has 3 completions and today is fresh, prepend `"Yesterday's focus is done. Here's today's."` — this replaces the standard opening only when no `yesterday_signal.tier` mood line applies (mood takes priority).
- Never emit numbers, "Day N", or streak counts.

**Life_context lock (Rule 7)**
- Compute a `life_context_frame`: `grief | burnout | anxiety | breakup | relationship | loneliness | work | generic` from `focus_areas + custom_focus_areas` using existing keyword map.
- Prompt: "Every step must be consistent with `life_context_frame`. A grief user must never receive a burnout step" (verbatim from brief).
- Post‑validation: if the coerced frame conflicts (heuristic keyword check on instructions), retry once, then fall back to `buildFallback` which is already frame‑aware.

**Caching (unchanged intent, tightened)**
- Per‑user per local date. Regenerate only on: `force`, new check‑in landed after cached row, focus areas edited, or a completion just arrived (existing behaviour).
- No mid‑day regeneration otherwise.

---

## 2. Client hook `useTodaysDailyFocus` — no logic changes

Already handles synchronous cache hydration, midnight rollover, completion optimistic update, silent refresh on check‑in event. Leave as is.

---

## 3. Card `YourPathTodayCard` — display rules

- **Always expanded on home** — already is; explicitly remove any conditional that could collapse. Confirm no ancestor collapses it.
- **Three steps visible immediately** — already the case.
- **Each step tappable, opens correct tool** — already wired via `TOOL_ROUTE` + `coerceTool`. Add unit-like guard: if `canonicalRoute === 'none'`, replace with `/journal/new` (never render a dead row).
- **Completed styling** — keep sage check + `line-through opacity-60`. Slight fade (opacity 0.7 on the row) — already close, tighten values.
- **All three complete** — already shows sage‑pale card with exact copy `"You've done today's focus. See you tomorrow."` (matches brief).
- **Midnight reset** — hook already ticks every 60s and re-hydrates for new local date.
- **Pattern / win lines** — display `focus.carry_context.continuity_note` (already rendered) plus a new optional `focus.pattern_line` under the opening in the same sage italic style.
- Remove the "Carrying" chip row from the front of steps? No — user did not ask; leave. Keep "Update what I'm carrying" pencil.

---

## 4. Files touched

- `supabase/functions/generate-todays-focus/index.ts` — rewrite prompt + validator + deterministic banks + energy tier + streak + pattern detection + yesterday tier.
- `src/components/dashboard/YourPathTodayCard.tsx` — render optional `pattern_line`, tighten completed fade, guarantee no dead‑route rows, ensure always expanded.
- `src/hooks/useTodaysDailyFocus.ts` — extend `TodaysDailyFocus` type with optional `pattern_line: string | null`, pass through in `rowToFocus`.

No DB migration. No new tables. No new routes.

---

## Technical notes

- Instruction banks live inside the edge function as typed constants keyed by `(frame, slot, tool, energy_tier)`. Small (~40 lines).
- Yesterday tier thresholds: 1–4 low, 5–6 mid, 7–10 good (per brief).
- "Yesterday" is `today_local − 1` in user's local date (client passes `local_date`; function derives `yesterday_local` by subtracting one day from that string).
- Streak query: single `select focus_date, completions from daily_focus where user_id and focus_date < today order desc limit 7`, count consecutive days from `today−1` down where `completions.length === 3`.
- All new prompt fields are additive; existing legacy columns (`anchor`, `extension`, `title`, `prompt`, `cta_label`, `cta_route`, `category`, `source`) stay populated as today.

---

## Verification

After shipping, I'll:
1. Deploy the function (auto).
2. Read the console + a synthetic call via `supabase.functions.invoke` from the browser to confirm valid JSON, correct tool routing, and word caps for each tier.
3. Visually confirm the card shows opening line referencing yesterday when a same‑day check‑in exists, three tappable steps, and the completed state after marking all three.
