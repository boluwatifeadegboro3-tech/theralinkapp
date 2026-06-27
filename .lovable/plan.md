## Goal
Fix four concrete problems in Your Path Today so the card is grammatical, personally accurate to signup selections, and lands the user on the *exact* tool every step promises.

## 1. Opening line is broken ("Because i am very stressed and scared has been with you…")

Root cause: the AI is dropping the user's raw custom-focus text (e.g. "I am very stressed and scared") straight into a template, producing lowercase "i" and a "<phrase> has been with you" subject/verb mismatch.

In `supabase/functions/generate-todays-focus/index.ts`:
- Tighten the system prompt so `opening_line`:
  - Speaks to the user in second person ("you / your").
  - Never quotes or paraphrases their `custom_focus_areas` text verbatim — uses the *meaning* of it instead (e.g. "stress and fear have been close this week" rather than echoing the raw sentence).
  - Banned templates: `"Because <X> has been with you"`, `"Because <X> has been part of your"`, anything starting with a lowercase pronoun, anything that pastes the custom text inside a sentence as if it were a noun.
  - Must start with a capital letter and read as one clean English sentence.
- Add a post-validation pass in `validateFocus`:
  - Reject openings that contain the banned phrases above or that contain the custom-focus string verbatim.
  - Force the first character uppercase; if the opening still fails, retry once, then fall back to `buildFallback`.
- Improve `buildFallback` so its opening is also grammatical when `customAreas` is present (use a short, generic line keyed off the *bucket*, never the raw text).

## 2. "Already a Today's Path on a brand new account, and it doesn't match what I picked"

The card currently skips the "What are you carrying?" stage as soon as any `life_experiences` exists from signup, but the AI focus is generated from a different mix of fields so it can feel unrelated.

In `supabase/functions/generate-todays-focus/index.ts`:
- Build the `focus_areas` passed to the model from the **union** of:
  - `profiles.life_experiences` (flattened — already handled)
  - `profiles.onboarding_goals`
  - `profiles.custom_focus_areas` (currently only sent as a separate field — also pass a *plain-language summary* the model can read)
  - Active `focus_lens` if set
- Add an explicit `ANCHORING CONTRACT` to the system prompt: the `theme`, `opening_line` and all three `instruction`s must each reference at least one item from `focus_areas`/`custom_focus_areas`. If the model returns a focus that mentions none of them, retry once with a stricter instruction, then fall back.

In `src/components/dashboard/YourPathTodayCard.tsx`:
- Keep the existing `hasAny` gate (so users who picked something at signup still see the path), but add a small "Update what I'm carrying" pencil affordance already present — make sure editing it forces a fresh focus generation (set `focus_areas_updated_at` then call `refresh(true)`).

## 3. Steps must always land on the exact tool they promise

Problem: the "Two minutes of slow breathing" step routes to `/emergency-calm`, which shows a chooser (Breathing Reset / Grounding / Body Scan) instead of starting breathing.

`/emergency-calm` already supports `?start=breathing|grounding|body-scan` and auto-starts when present.

In `src/components/dashboard/YourPathTodayCard.tsx`:
- Update `TOOL_ROUTE` so each tool deep-links the user straight into the action:
  - `breathe` → `/emergency-calm?start=breathing`
  - `ground`  → `/emergency-calm?start=grounding` (keeps the same animated sequence as the breathing route, replaces the current `/moments/ground` selector page)
  - `moment`  → `/emergency-calm?start=grounding` (fallback when the model picks the generic "moment")
  - `journal`, `reflect`, `thera_ai`, `ritual` — unchanged.
- Keep `coerceTool` as the safety net so the *instruction text* still dictates the destination even when the model mislabels the tool.

In `supabase/functions/generate-todays-focus/index.ts`:
- Update `TOOL_DEFAULT_ROUTE` and `ALLOWED_ROUTES` to mirror the new deep-linked routes so cached `route` values written into `daily_focus` are also correct.
- Remove `/skill-library` from `ALLOWED_ROUTES` and add a system-prompt rule: never route to a library/selector page; pick a concrete tool. If the model emits `/skill-library`, the validator coerces it to `breathe` or `ground` based on the instruction text.

## 4. Update copy & sub-lines

In `src/components/dashboard/YourPathTodayCard.tsx`:
- `TOOL_SUBLINE` for `breathe` → "Starts a 60-second breathing reset".
- `TOOL_SUBLINE` for `ground` → "Starts the 5-4-3-2-1 grounding sequence".
- `TOOL_SUBLINE` for `moment` → "Starts a grounding moment".

## Out of scope
- No changes to the dashboard layout or other cards.
- No new tables, no schema changes.
- The legacy `src/lib/yourPathLibrary.ts` is not the rendering path anymore; leaving it untouched.

## Files to change
- `supabase/functions/generate-todays-focus/index.ts` — prompt, validation, anchoring rules, fallback, routes.
- `src/components/dashboard/YourPathTodayCard.tsx` — `TOOL_ROUTE`, `TOOL_SUBLINE`, force-refresh after editing carrying.

## Verification
1. Open the dashboard with custom focus text "I am very stressed and scared" and confirm the opening line is one grammatical second-person sentence with no echoed raw text.
2. Tap the "Two minutes of slow breathing" step → the breathing animation starts immediately (no chooser).
3. Tap the grounding step → 5-4-3-2-1 sequence starts immediately.
4. Edit "What I'm carrying", save, and confirm the focus regenerates and now references the new selection.
