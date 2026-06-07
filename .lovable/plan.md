# Remove Companions

Guided-read **Companions** (the `/companions` pages with `co-*` lessons) come out completely. The AI chat **Thera** — sometimes described as "your AI companion" in copy — stays untouched.

## What gets removed

**Pages & routes**
- Delete `src/pages/Companions.tsx` and `src/pages/CompanionLesson.tsx`.
- Remove the two lazy imports and both `/companions` route entries in `src/App.tsx`.

**Data**
- Delete `src/data/companions.ts` (types + `COMPANIONS` array + `COMPANION_TRACK_IDS`).

**Dashboard surfaces**
- `BetweenSessionGrid.tsx`: drop the `{ id: 'companions', to: '/companions' }` tile. Keep the Thera tile (its description "24/7 AI companion" refers to the chat).
- `ContinueWhereYouLeftOffCard.tsx`: remove the `companion` icon entry and the JSDoc reference; the card will still surface journal + skill activity. If only companion entries existed for a user, the card naturally hides via its existing empty-state.
- `TherapistSuggestionCard.tsx`: drop the `case 'companion'` in route resolution.

**Best Next Step / Today's Focus**
- `useBestNextStep.ts`: remove the `'unfinished-companion'` source, the priority step that routes to `/companions/...`, the steady-state pool item that uses `journey.companion`, and the tag-driven "Open a gentle read" branch (it pointed at `journey.companion.route`). The cascade keeps: session → onboarding → tag (overwhelm → grounding skill; sleep → evening ritual) → no check-in → no journal → evening → steady (grounding skill / journal only).
- `useTodaysFocus.ts`: same pruning (kept on disk per prior plan but currently unrendered — still strip companion refs so it compiles).

**Focus journey**
- `src/lib/focusJourney.ts`: remove the `companion` field from `FocusJourney`, every per-group `companion: {...}` assignment, and the fallback companion. `builtAround` and `skill` stay.

**Onboarding**
- `useFirstDayChecklist.ts`: remove the `'companion'` `ChecklistKey`, its default, its detection branch (`co-` / `companion` prefix), and its checklist item. Total step count drops by one.
- `GettingStartedChecklist.tsx`: remove the companion row and the "meet a Companion" copy.

**Layout / next-step footer**
- `NextStepFooter.tsx`: remove `'companion'` from `NextStepKey` and the `{ key: 'companion', ... }` entry.
- `TherapeuticTools.tsx`: drop `'companion'` from the `prefer` array.

**Therapist portal**
- `SuggestResourceDialog.tsx`: remove the entire `companion` assignment type (UI option, picker, validation, payload branch). Other resource types (skills, journal prompts, etc.) keep working. No DB migration — existing rows with `assignment_type` referencing companions remain readable, just no longer creatable; the consuming card (`TherapistSuggestionCard`) loses its companion route case in the same pass, so those legacy rows fall through to its default.

**Edge functions**
- `supabase/functions/_shared/focusPathFallback.ts`: remove `COMPANIONS` map, `companion` field on `FocusPath`, `KNOWN_COMPANION_IDS`, `COMPANION_LOOKUP`, and every per-phrase `companion:` line. Return shape becomes `{ skill, ritual, builtAround, ... }` without `companion`.
- `supabase/functions/build-support-path/index.ts`: drop the companion import, the prompt instructions that mention a companion, and the companion field in the validated response. Trace the single client caller and drop its `plan.companion` read (the explore agent flagged this — I'll handle in the same pass).

**i18n**
- `en/landing.json` key `"A quiet companion between sessions."` (line 168): remove if it's unused after the landing components are scrubbed; otherwise rewrite to "A quiet space between sessions." The 15-locale `ai_companion`, `thera`, `unlimitedAI`, `welcomeBody`, `theraBody`, and `promo.theraDescription` strings stay — they describe Thera.

**Memory**
- Delete `mem://features/companions-as-guided-reads` and remove its index entry. Keep `mem://ai/thera-ai-companion-system`.

## Explicitly kept (AI Thera chat)

- All `'AI companion'` / `'Thera ... AI companion'` copy in subscription, landing (`WhatItIs.tsx`), `AppGuide.tsx`, `FeatureLimitOverlay.tsx`, `questionnaireConfig.ts` (`ai_companion` option), and the recommend-regulation persona prompt.
- The Thera tile in `BetweenSessionGrid` and all `dashboard.json` / `common.json` Thera strings across 15 locales.

## Out of scope

- No DB schema migration (existing `user_tool_entries` rows with `co-*` tool_ids are left in place; they just stop being surfaced).
- No changes to the AI Thera chat, subscription tiers, therapist portal beyond `SuggestResourceDialog`, or any non-companion dashboard card.
