## Problem

The "Daily reflection" card on the Dashboard (`src/pages/Dashboard.tsx` line 253–261) currently shows a static motivational quote from `src/data/quotes.ts`, picked only from onboarding goals. It never adapts to what the user is actually facing today — their Carrying tags, latest check-in, Today's Focus theme, or trending wellbeing dimensions.

## Goal

Turn the Daily reflection line into a personalised, present-tense reflective sentence that responds to the user's current context. Same visual card, same "Daily reflection" eyebrow, same serif italic — only the source of the sentence changes.

## Approach

1. New edge function `generate-daily-reflection` (mirrors `generate-reflection-prompts` conventions: `verifyJwt`, CORS, Lovable AI gateway, `google/gemini-2.5-flash`).
   Reads for the signed-in user:
   - Today's Carrying tags + Today's Focus theme from `daily_focus` / `check_in_themes`
   - Most recent 1–3 `check_ins` (mood_int, feeling_tags, reflection_text)
   - `user_intelligence_profile` snapshot (dominant themes, current struggle)
   - Trending `wellbeing_dimensions` (worsening direction wins)
   - Fallback: `profiles.life_experiences` + `custom_focus_areas`

   Returns `{ reflection: string }` — one warm, second-person reflective line, 12–24 words, plain English, no advice, no clinical jargon, no "you should". Never a generic motivational quote.

   Deterministic fallback: keyword-mapped sentences (grief / burnout / anxiety / relationships / work / low mood / general) so the card never shows a broken state.

2. Client hook `useDailyReflection` in `src/hooks/useDailyReflection.ts`:
   - Caches result per user + local date in `localStorage` (`theralink:daily_reflection:<uid>:<yyyy-mm-dd>`).
   - Invalidates on `theralink:check-in-saved`, `theralink:carrying-updated`, and `theralink:focus-plan-updated` so it refreshes the moment context changes (matches existing reactive pattern used by the Focus Plan).
   - Returns `{ reflection, loading }`.

3. Update `src/pages/Dashboard.tsx`:
   - Remove `getPersonalizedQuote` usage for this card only (the `DailyQuote` component elsewhere is untouched).
   - Render `reflection` from the hook inside the existing card. Keep eyebrow, gradient, serif italic styling exactly as-is. Show a subtle shimmer while loading; on failure fall back to the deterministic sentence.

## Out of scope

- No changes to `DailyQuote.tsx`, `Reflect.tsx`, `generate-reflection-prompts`, or `src/data/quotes.ts`.
- No visual redesign of the card.
- No new tables or migrations.
