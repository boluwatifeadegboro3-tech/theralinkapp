## Finish the tailored check-in screen + remaining logo swaps

### 1. Render the `'tailored'` step in `src/pages/CheckIn.tsx`

Right now the guided flow advances `step` to `'tailored'` after the user picks a need, but no UI block matches that step — the screen goes blank. Add it.

**Behaviour**
- On enter, call the existing `build-support-path` edge function with:
  - `topItem` = first feeling tag if present, else first word of `promptResponse` / `freeText`
  - `topItemLabel` = the source sentence (capped 120 chars)
  - `intensity` = state value
  - `needType` = state value
  - `allSelected` = `[needType, ...feeling words]`
- While loading: small centered spinner + "Putting something together for you…"
- On success: render the returned `PathPlan`:
  - `acknowledgement` as a soft lead-in line
  - `insight` as the body
  - Primary CTA card → matched reset (`navigate(plan.reset.route)`), label "Try this 2-minute reset" + `plan.reset.title` + `plan.reset.why`
  - Secondary CTA card → matched companion (`navigate(plan.companion.route)`), label "Read: " + `plan.companion.title` + `plan.companion.why`
  - Tertiary link → `/journal?prompt=<encoded plan.journalPrompt>`
  - Footer: `gentleNextStep` + two buttons "Back to dashboard" / "I'm done"
- On error: fall back to existing `<PostCheckinSuggestion />` component with the captured mood/tags/reflection, so the screen never dead-ends.

**Wiring**
- Add a `useEffect` keyed on `step === 'tailored'` that invokes the function via `supabase.functions.invoke('build-support-path', { body })` and stores `plan` + `loading` + `error` in local state.
- Reuse the existing crisis modal; do not change save logic.

### 2. Remaining `<Sparkles>` → `<TheralinkLogo>` swaps

Swap the brand/AI-badge sparkles in these spots (leave functional/semantic sparkles alone):

- `src/components/dashboard/FocusSuggestionsCard.tsx` (header badge)
- `src/components/dashboard/DailyQuote.tsx` (header badge — keep emoji circle)
- `src/components/dashboard/TrackRecommendations.tsx` (header)
- `src/components/dashboard/TodaysPractice.tsx` (header — keep `reasonIcons` Sparkles fallback)
- `src/components/dashboard/InlinePractice.tsx` (two section badges)
- `src/components/dashboard/FocusAreas.tsx` (two insight badges)
- `src/components/checkin/PostCheckinSuggestion.tsx` (header badge)
- `src/components/dashboard/AIInsightsPanel.tsx` (header badge only)

Use `<TheralinkLogo size="xs" />` inline (replacing `h-3.5 w-3.5` sparkles) and `<TheralinkLogo size="sm" />` inside `w-8 h-8` badge wrappers, dropping the colored ring for a cleaner look.

**Explicitly leave alone:** `FeelingTags.tsx` (hopeful icon) and `CheckInStreak.tsx` (streak marker).

### Out of scope
- No new edge functions or DB changes.
- No i18n updates for the new tailored copy yet (English only).
- No changes to mood/intensity/need save payload (already done).
