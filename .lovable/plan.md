## 1. "What brings you to Theralink?" — more options + customizable

File: `src/pages/Onboarding.tsx` (step 4, `GOAL_OPTIONS`)

Expand the list from 4 to ~12 plain-language options:
- Support between sessions
- Track how I'm feeling
- Feel less alone
- Prepare for sessions
- Reflect on what I'm going through
- Learn coping skills
- Calm my body when things spike
- Make sense of my thoughts
- Build a steadier routine
- Process something hard
- Find a therapist
- Just exploring for now

Add a **"Something else"** custom input below the chips (same pattern as `FocusAreas.tsx` — `Input` + `Add` button, chips for added entries with remove `X`). Saved to a new `profiles.custom_onboarding_goals text[]` column (migration) alongside existing `onboarding_goals`.

## 2. "What's been on your mind?" — already customizable, expand reach

File: `src/components/onboarding/LifeExperienceStep.tsx` — already wraps `FocusAreas` taxonomy (32 items across 8 groups) and already supports custom entries via `custom_focus_areas`. Add a clearer subtitle and ensure the **"Something else"** input is visible without scrolling to the bottom (move it to top of each group's empty state, plus keep the global one). Add 4–6 more taxonomy items to `src/lib/lifeExperiences.ts` in the underfilled groups (parenthood, big_life_moments, hidden_struggles) so the picker feels richer.

## 3. Guided check-in — more detailed + tailored next step

File: `src/pages/CheckIn.tsx`

Current guided flow steps: `pick → open → mood → heaviness → helped → done`. Make it richer and end with a tailored action:

1. **Mood** (existing 1–10 gradient) — keep.
2. **Feeling tags** — surface `FeelingTags.tsx` as a real step (currently underused). Pick up to 3.
3. **What's loudest right now** — short reflection (existing `open`), capped 200 chars.
4. **Intensity** — 1–10 slider ("How loud is it right now?").
5. **What would help most** — 3 chips: *Calm my body* / *Make sense of it* / *Feel heard*.
6. **Done → Tailored next step screen** (replaces the current generic done):
   - Calls existing `build-support-path` edge function with `{ topItem: top tag/word, intensity, needType }`.
   - Renders the returned `acknowledgement`, `insight`, a **primary CTA** to the matched 2-min reset (`/tools/...` or `/moments/...`), a **secondary CTA** to a matched companion read, and the journal prompt as a "Write about this" link.
   - Falls back to `PostCheckinSuggestion.tsx` (already exists) when the edge function fails.

Add a thin progress dot row at the top of the guided flow (5 dots) so it feels intentional.

## 4. Replace sparkle badges with the Theralink logo

The sparkle icon the user circled is decorative branding, not functional. Swap `<Sparkles>` for `<TheralinkLogo size="sm" />` in **branded/AI-badge** spots only:

- `src/pages/Onboarding.tsx` line 154 — done screen badge.
- `src/components/dashboard/FocusSuggestionsCard.tsx` line 123 — header badge.
- `src/components/dashboard/DailyQuote.tsx` line 67 — quote badge.
- `src/components/dashboard/TrackRecommendations.tsx` line 25 — header.
- `src/components/dashboard/TodaysPractice.tsx` line 68 — header (keep the `reasonIcons` Sparkles fallback as-is, it's a different meaning).
- `src/components/dashboard/InlinePractice.tsx` lines 213, 312 — section badges.
- `src/components/dashboard/FocusAreas.tsx` lines 421, 439 — insight badges.
- `src/components/checkin/PostCheckinSuggestion.tsx` line 170 — header badge.
- `src/components/dashboard/AIInsightsPanel.tsx` — header badge (keep the array entry; only swap the visual one).

**Leave alone** (these use Sparkles with a distinct semantic meaning, not as a brand mark):
- `src/components/checkin/FeelingTags.tsx` — "hopeful" feeling icon.
- `src/components/dashboard/CheckInStreak.tsx` — streak milestone marker.

## Technical notes

- **Migration**: add `custom_onboarding_goals text[] default '{}'` to `profiles` (RLS already covers `profiles`).
- **No new edge functions** — reuse `build-support-path` and `suggest-focus-areas`.
- **TheralinkLogo**: use `size="sm"` (32×32) inside existing `w-8 h-8 rounded-*` badge wrappers, drop the colored background ring for cleaner brand presence; for `h-3.5`/`h-4` inline spots use a new `size="xs"` (20×20) variant added to `TheralinkLogo.tsx`.
- **Check-in state**: extend the `Step` union to `'mood' | 'tags' | 'open' | 'intensity' | 'need' | 'tailored' | 'done'`. Persist the new fields (`feeling_tags`, `intensity`, `need_type`) into the existing `check_ins` row via JSON column (already supported) or extend the insert payload.

## Out of scope

- Editing the heart icon next to "GETTING TO KNOW YOU" (different from the sparkle the user circled).
- Translating new labels into all 15 i18n locales (English first; i18n can follow).
