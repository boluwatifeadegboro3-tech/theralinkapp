# Today's Focus v4

Scope: `src/components/dashboard/YourPathTodayCard.tsx` (the active Today's Focus on the home screen), `src/hooks/useTodaysDailyFocus.ts`, `supabase/functions/generate-todays-focus/index.ts`, and the `daily_focus` table. No other home-screen file is touched.

## 1. Always fully expanded
Remove any collapsed/intro state from `YourPathTodayCard`. On mount, render the header + all three steps immediately. No "tap to reveal", no stage gating, no progressive disclosure.

## 2. Steps are direct instructions
Each of the three steps renders exactly:
- Time label pill: `Right now` / `Later today` / `Tonight`
- Instruction line: one direct imperative sentence (e.g. "Write down the one thing sitting heaviest right now. Don't explain it. Just name it.")
- Sub-line: routing hint derived from `step.tool` (`Opens journal`, `Opens breathing Moment`, `Opens Reflection Mode`, `Opens Thera AI`, `Opens evening ritual`, `Opens grounding Moment`)
- Whole row is a button — tap routes to `step.route` directly. No choice UI, no "alternatives", no "skip".

The edge function prompt is rewritten to forbid hedging language ("you might", "try", "consider") and require imperative phrasing. Tool routing map stays as already defined in `FocusStep.tool`.

## 3. Resets every 24 h at local midnight
Already partially in place via `useTodaysDailyFocus` (local-date key + minute tick). Lock it down:
- Cache key = `user_id + focus_date` where `focus_date` is the user's local YYYY-MM-DD (sent from client to edge function).
- Unique index `(user_id, focus_date)` enforced (already present).
- Same-day reopen → return cached row, never regenerate.
- First open after local midnight → generate fresh.

## 4. Always different from the last 3 days
Edge function changes:
- Before generating, fetch the last 7 `daily_focus` rows for the user ordered by `focus_date desc`.
- Persist `theme`, `opening_line`, and per-step `instruction` + `tool` so they can be diffed.
- Pass the last 3 days into the LLM prompt as "Avoid repeating: themes=[…], opening lines=[…], step tools per slot=[…], instructions=[…]".
- Post-generation guard: if the model returns a theme used in last 3 days, or any step instruction that matches (case-insensitive) one from last 7 days, or repeats the same `tool` in the same slot as yesterday, re-roll once with a stricter "must differ" instruction. If it still collides, mutate the offending slot by swapping to the next-best tool from a fixed fallback ladder per slot.
- Keep 7-day rolling window in the table; older rows beyond 30 days are pruned by a lightweight delete in the same function.

## 5. Always anchored to the user's life_context
The prompt continues to load `profiles.life_experiences`, `custom_focus_areas`, and `onboarding_goals`. Reinforced rule: "The theme must stay within the user's life_context. Vary the *angle*, not the subject. A grief user always gets grief-aware steps; a burnout user always gets burnout-aware steps." If `life_context` is empty, fall back to a neutral grounding theme but still vary day to day.

## 6. Completed state
- New local state in `YourPathTodayCard` tracks which steps the user has tapped. Persist per-day in `localStorage` under `theralink:focus-completed:<focus_date>` so it survives reload. (No schema change needed for completion — purely client-side.)
- Tapping a step marks it complete on return to the card (set on click; the route navigation already happens).
- When all three are complete: card collapses into a single quiet row:
  - Background `bg-sage-50` (sage-pale token already in palette; if absent we use `rgba(45,74,62,0.06)`)
  - Small sage check icon (`Check` from lucide, forest green)
  - Single line: "You've done today's focus. See you tomorrow."
  - Card remains in place (no removal, no reorder).
- Resets automatically at local midnight because the storage key is keyed on `focus_date`.

## What does NOT change
- Home screen hierarchy, spacing, greeting, Theralink Notice, Moments grid, Recent entries, Thera AI entry — untouched.
- `DailyFocusCard.tsx` (legacy v3) and `TodayFocusCard.tsx` (older variant) are not edited; only the active `YourPathTodayCard` path is updated.
- No new tables. `daily_focus` already has `theme`, `opening_line`, `steps`, `focus_date`, and the unique index.

## Technical notes
- Edge function input: `{ local_date: "YYYY-MM-DD", force?: boolean }`. It computes the last-3 / last-7 history server-side from `daily_focus` filtered by `user_id`.
- Step shape unchanged: `{ when, instruction, tool, route }`. Sub-line label is derived client-side from `tool` so the model only needs to pick the tool.
- Anti-repetition fallback ladder per slot:
  - Right now: `moment` → `ground` → `journal` → `thera_ai`
  - Later today: `journal` → `reflect` → `thera_ai` → `moment`
  - Tonight: `ritual` → `reflect` → `journal` → `moment`
- Completed copy is a single string constant for easy future tweaking.

## Verification
After build, open the home screen and confirm: card is fully expanded on first paint, three direct-instruction steps visible, each tap navigates to its tool, marking all three shows the sage completed state, and a forced date change (devtools) reloads a fresh plan. Other home-screen sections render identically to before.
