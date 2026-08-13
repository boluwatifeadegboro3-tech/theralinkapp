# Adaptive check-in, collapsed quick card, and no more stray markup

## 1. Quick check-in card folds until a mood is picked

On the dashboard card, everything below the five faces ("What's on your mind?", the topic grid, "Add your own", the save button, the privacy line) starts hidden. Tapping any face unfolds the rest with the same gentle motion already used elsewhere. Tapping a different face keeps it open. If a check-in already exists for today, the card keeps its current "logged for today" summary state.

## 2. Fix the `<i>` text appearing in reflections

The AI-written reflection is sometimes returned wrapped in HTML tags, so users literally see `<i>…</i>` — both on the "What we heard" screen and in the Journal / Check-ins list.

Fix in two places so it can never resurface:
- Tighten the reflection prompt so the model is told to return plain text only, with no HTML or markdown (the current prompt mentions "italic style", which is what invites the tags).
- Add a shared `cleanAiText()` helper that strips HTML tags, stray markdown (`*`, `_`, backticks) and code fences, and run every AI-authored string through it before it is stored and before it is displayed. Applied to the check-in reflection, the check-ins/journal list, and the other AI-authored copy surfaces (Thera insights, focus plan lines, next steps) so no surface can leak markup.
- Existing saved reflections are cleaned on read, so old entries stop showing the tags too.

## 3. Adaptive check-in flow

Today the flow is a fixed five-step questionnaire. It becomes conditional, driven by what the person just said.

```text
1. How are you arriving today?        (always)
        |
2. Which word feels true right now?   (always; word list adapts to step 1)
        |
   Theralink reads steps 1 + 2
        |
   positive / steady ------------> light reflection, then finish
   distress ---------------------> 3. Where do you notice this feeling
                                       in your body?
                                       |
                                  4. Finish this: … (only when it adds value)
                                       |
                                  5. What we heard + next steps
```

Details:
- **Step 1** unchanged: the time- and context-aware opening question, text or voice.
- **Step 2** keeps its title but the offered words are chosen from the step 1 text — e.g. worry language surfaces anxious / restless / tense; depletion language surfaces tired / heavy / flat; positive language surfaces lighter / grateful / settled / content. A neutral base set is always included plus "add your own".
- **Step 3** is retitled "Where do you notice this feeling in your body?" and only appears when the combined signal reads as distress (anxious, overwhelmed, heavy, restless, raw, exhausted, tense, low, numb, angry, or clear distress wording in step 1). It is skipped entirely for grateful, settled, okay, lighter, happy, content, calm.
- **Step 4** (the sentence stem) becomes optional: shown when there is something to unpack — distress, a mixed/ambivalent answer, or a very short step 1 answer. Skipped when the person is steady and already wrote a full answer. The stem itself stays adaptive as it is today.
- Progress dots reflect the steps actually in the person's path, so a short path shows a short journey rather than skipped-looking gaps.
- The decision uses the accumulated answers (step 1 text + chosen words + any custom word), not just the last tap.

Visual design, typography, colours, spacing and animations stay exactly as they are.

## 4. Spacing and organisation pass

A consistent-rhythm pass across the main client screens — dashboard, check-in flow, journal/check-ins list, progress, toolkit — normalising card padding, gaps between sections, and section-heading spacing to one scale, so nothing feels cramped. No new visual language, purely breathing room and alignment.

## Technical notes

- `src/components/dashboard/QuickCheckInCard.tsx`: `expanded` state gated on `mood !== null`, animated with the existing framer-motion collapse pattern.
- `src/lib/text/cleanAiText.ts` (new): tag/markdown stripper; applied in `CheckInFlow.tsx`, the check-ins list, `reflect-on-checkin` output handling, and other AI copy render points.
- `supabase/functions/reflect-on-checkin/index.ts`: prompt updated to forbid HTML/markdown; output sanitised server-side too.
- `src/pages/CheckInFlow.tsx`: replace the fixed `StepIdx 0..4` with a computed step path derived from `analyzeCheckInText` plus selected mood words; add `distressSignal()` and `needsSentenceStep()` helpers; adapt the mood word list per analysis; retitle step 3.
