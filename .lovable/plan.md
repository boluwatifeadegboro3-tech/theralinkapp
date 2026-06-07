## What we're fixing

1. **Step 2 ("Try a grounding skill") never marks as done.** The `/moments/ground` page only writes to `user_tool_entries` if the user taps the optional "better / same / worse" reflection. Skipping that exits the flow with no record, so the journey checklist can never tick it.
2. **The journey isn't actually different per user.** It currently picks one of 8 hardcoded copies based on the user's Focus Area *group*. Two users with very different ticked experiences (e.g. "panic attacks" vs "burnt out") see identical steps.

## Plan

### 1. Mark step 2 done when the grounding sequence is finished

In `src/pages/moments/Ground.tsx`, when `active` first reaches `SENSES.length` (the "You're here" state):
- Insert a `user_tool_entries` row immediately with `tool_type: 'moment_ground_complete'`, independent of the reflection answer.
- Also set a `theralink_journey_skill_done` localStorage flag for instant client-side reflection.

In `src/hooks/useFirstDayChecklist.ts`:
- Also select `tool_type` (not just `tool_id`) and count any row whose `tool_type` starts with `moment_` or `tool_` as a completed skill.
- OR'd with the localStorage flag so the pill ticks even before the network round-trip.

This keeps the existing reflection insert as a bonus signal but no longer requires it for the journey to progress.

### 2. Personalize the first journey per user (hybrid)

Replace group-only resolution in `src/lib/focusJourney.ts` with a layered resolver:

**Layer A — Item-level deterministic map (primary).**
Add a new `ITEM_JOURNEY` map keyed by life-experience ids (e.g. `panic_attacks`, `burnt_out`, `breakup_or_divorce`, `grieving_someone`, `feel_lonely`, `not_feeling_like_myself`, `anger_dont_know`, `sleep_stopped_working`, `mind_wont_switch_off`, `struggling_to_trust`, `pregnancy_loss`, `a_diagnosis`, `conflict_with_family`, `parent_ageing_or_dying`, `worried_about_money`, `hating_my_job`, `something_that_happened`, `flashbacks_or_triggers`, `new_parent_overwhelm`, `moved_or_starting_over`, `coming_out`, `hiding_what_im_really_feeling`, etc.).
Each entry defines the 3 personalised steps (`skill`, `journal`, `circle`) with copy + route that matches that specific experience — e.g. panic → cold-water/TIPP skill; grief → letter-you-won't-send journal; burnout → 2-minute work reset.
Resolution: pick the user's top-ranked ticked item (first selected wins on ties), fall back to its group entry, fall back to the existing default.

**Layer B — AI fallback (only when no deterministic match).**
If the user's selection set has no item-level mapping AND no group mapping (e.g. only custom "Something else" entries, or an unmapped combination):
- Call a new edge function `generate-first-journey` that uses Lovable AI (`google/gemini-3-flash-preview`) to return a structured JSON journey: `{ themeLabel, builtAround, skill, journal, circle }` with routes constrained to our existing list (`/moments/ground`, `/journal?compose=1`, `/circles`, etc.).
- Cache the result on `profiles` in a new `first_journey_cache jsonb` column keyed by a hash of the user's focus-area ids, so we generate once and reuse until their focus areas change.
- `useFirstDayChecklist` reads the cached value when present; otherwise triggers generation in the background and shows the default journey until it arrives.

### Files changed

- `src/pages/moments/Ground.tsx` — insert completion row + localStorage flag on reaching final state.
- `src/hooks/useFirstDayChecklist.ts` — broader skill-completion detection + read AI cache.
- `src/lib/focusJourney.ts` — new `ITEM_JOURNEY` map + layered `resolveFocusJourney` (item → group → AI cache → default).
- New `supabase/functions/generate-first-journey/index.ts` — Lovable AI call returning structured JSON.
- New migration — add `first_journey_cache jsonb` and `first_journey_cache_key text` to `public.profiles`.

### Out of scope

- No changes to onboarding, focus-area picker, dashboard layout, or other journey-step destinations.
- No re-introduction of `BestNextStepCard`.
