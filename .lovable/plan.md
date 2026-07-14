# Today's Focus refinements

Four focused changes to `YourPathTodayCard`, `useFocusActionPlan`, `generate-focus-plan`, and `TheraOpenerCard`. No new tables. Existing generation/scoring logic preserved.

## 1. Remove the "Swap" action

**Why:** the swap generator keeps falling back to the same "Name it to tame it" action, which feels broken.

- `src/components/dashboard/YourPathTodayCard.tsx`: remove the Swap button from each slot's action row (keep Done, Skip, Save).
- `src/hooks/useFocusActionPlan.ts`: remove the `swap()` function from the returned API (leave `complete`, `skip`, `save`, `reload`).
- `supabase/functions/generate-focus-plan/index.ts`: remove the `swap_slot` branch. Function only supports full-plan generation.

## 2. Remove "Chosen because" rationale line

- `YourPathTodayCard.tsx`: delete the `Chosen because …` paragraph under the theme header. Keep the theme title, the Carrying chips, and the 4 slot cards. Per-slot `reason` text stays (that's the short "why this action" line inside each slot).

## 3. Carrying updates → live regenerate the whole plan

Today, editing Carrying tags updates `daily_focus` but the 4 action slots don't refresh. Make the plan reactive to Carrying edits, including the "Something else" free-text path.

**UI (`YourPathTodayCard.tsx`)**
- When the user adds/removes a Carrying chip, or submits the "Something else" free-text input, call a new `regeneratePlan()` from the hook after persisting the tag change.
- Add a lightweight loading state on the slot grid ("Adapting today's plan…") while regeneration runs.
- Free-text "Something else" input: on submit, send the raw string alongside the tag list.

**Hook (`useFocusActionPlan.ts`)**
- Add `regeneratePlan(opts?: { customText?: string })` that:
  1. Marks all of today's `pending` recommendations as `replaced`.
  2. Invokes `generate-focus-plan` with `{ force: true, custom_text?: string }`.
  3. Replaces local state with the returned rows.

**Edge function (`generate-focus-plan/index.ts`)**
- Accept `{ force?: boolean, custom_text?: string }`.
- When `force` is true, ignore the "already has N recommendations for today" short-circuit and regenerate all 4 slots.
- Always re-read latest `daily_focus.carrying_tags` before scoring so tag edits take effect.
- When `custom_text` is present:
  - Call Lovable AI Gateway (`google/gemini-2.5-flash`) with a small classifier prompt: input = free text + the library's category list; output (structured) = `{ inferred_tags: string[], categories: string[], intensity_hint: "low"|"medium"|"high", rationale: string }`.
  - Merge `inferred_tags` into the tag set used by the scoring engine, and boost `focus_action_library` rows whose `category`/`triggers` intersect `categories`.
  - Persist the inferred tags back onto `daily_focus.carrying_tags` (dedup) so subsequent renders reflect what Thera understood.
- Keep the existing 14-day novelty filter and time-band matching untouched.

**Notes**
- No schema change. `custom_text` is transient input only.
- LOVABLE_API_KEY already available; single generateText call with `Output.object` schema, low token budget.

## 4. Thera opener → open chat with the question, not journal

`src/components/dashboard/TheraOpenerCard.tsx`:
- Remove the "Write about it" journal CTA and its link.
- Keep a single primary CTA labeled "Talk to Thera" that navigates to `/support-chat?prompt=<question>&source=thera_opener`.
- `src/pages/SupportChat.tsx`: on mount, read `prompt` query param and pre-fill the composer (or auto-send as the user's first message — matches existing pattern if one exists; otherwise pre-fill only, no auto-send, so the user chooses to send).

## Files touched

- `src/components/dashboard/YourPathTodayCard.tsx` — remove Swap button, remove "Chosen because" line, wire Carrying edits + "Something else" to `regeneratePlan`, add adapting state.
- `src/hooks/useFocusActionPlan.ts` — drop `swap`, add `regeneratePlan({ customText? })`.
- `supabase/functions/generate-focus-plan/index.ts` — remove swap branch, add `force` + `custom_text` handling, integrate Lovable AI classifier for free text, re-read carrying tags each run.
- `src/components/dashboard/TheraOpenerCard.tsx` — single CTA to `/support-chat?prompt=…`.
- `src/pages/SupportChat.tsx` — read `prompt` query param and pre-fill composer.

## Out of scope

- No changes to `focus_action_library` seed data.
- No changes to `daily_focus` schema or `TodayFocusCard` (legacy card).
- No changes to Phase 2/3/4 audit work.
