# Track: check-in → useful response → visible progress

A rebuild of the tracking loop so Theralink feels like it is paying attention alongside the user, not asking them to report data. Plus the specific fixes you listed.

## 1. Check-in (one system, two depths)

**Quick check-in stays the fast lane.** Full check-in becomes the adaptive one.

Add to the full check-in, adaptively (never all at once):
- Feeling words (1-3): Settled, Heavy, Anxious, Flat, Okay, Tired, Lighter, Raw, Restless, Grateful. No forced negative.
- Wellbeing 1-5: "Overall, how are you doing today?" (Really struggling → Feeling good). Never called a score, clinical or otherwise.
- Energy: Low / Medium / High.
- Sleep: "How did you sleep?" Poorly / Okay / Well — asked only when relevant (not asked yet today, or tiredness/low energy signals), never as a duration field.
- Free-text "How are you arriving today?" stays optional, text or voice.

Adaptive branching:
- Positive words (Grateful, Settled, Lighter) → "What do you think helped you feel this way?" No problem-hunting.
- Difficult words (Anxious, Restless, Heavy) → "What's taking up the most space right now?" with options: Something that happened · Something I'm worried about · Work or study · Relationships · My thoughts · I'm not sure.
- Body/tension only surfaces when tension is mentioned, and stays optional.
- Question order rearranges by what the user has already said and what we already know about them.

**Quick → More detail carries over.** Selecting mood/sleep/energy/topics in the quick card and tapping "Add more detail" now pre-fills the full check-in and updates the same record instead of starting blank. Nothing selected is lost.

## 2. The check-in always gives something back

Replace any "Thanks for checking in" ending with **Today's Reflection**: two or three sentences reflecting back what the user actually said, then one next step ("What might help") that opens the exact tool — not a tools index. Every recommendation anywhere in the app links straight to the specific exercise.

## 3. Track page (rebuild of Progress)

Four sections, one screen, one clear insight each:

1. **How have you been** — plain sentence summary plus one small, quiet wellbeing line chart. The chart is supporting, not the headline.
2. **What you've been feeling** — recurring feeling words with counts, plus themes from the user's own words (Work, Relationships, Overthinking, Sleep, Confidence) only when there is enough data.
3. **What's changing** — comparison against the user's own previous period. Never against other users.
4. **Something worth noticing** — appears only when a real pattern exists, in cautious observational language.

Ranges: 7 days · 30 days · 90 days · 1 year. Each range answers "what changed during this period?" before showing data.

Also: **Personal progress** (change the user wouldn't notice themselves), **Weekly reflection** (one optional question a week, saved into their history), and **What helps me** (built from tools they actually use, cautious wording, never causal claims).

Removed from Progress: duplicated metric cards, wellbeing wheel clutter, gamified streak framing, questionnaire-first layout. No points, badges or leaderboards.

Language rules enforced throughout: no diagnosis, no severity, no prediction, no "your anxiety is getting worse". Only "You've mentioned…", "It looks like…", "Something worth noticing…".

## 4. Today's Focus vs Focus areas

- **Today's Focus** = what's on your mind today and getting through it. Time-of-day labels ("Right now", "Later today", "This afternoon", "Tonight") are removed from the card and from the generator. Actions become a plain ordered list and can be more than four when the day warrants it.
- **Focus areas** = what Theralink understands you're generally working through. Copy on both surfaces will state the difference plainly.

## 5. Your first journey (new-user steps)

Rewritten as the steps that actually make Theralink work for a new person:
1. Set how Thera talks to you (tone and pronouns)
2. Turn on a daily check-in reminder so your wellbeing gets tracked
3. Set what you're carrying right now (Today's Focus)
4. Do your first check-in
5. Try one exercise, and write your first reflection

Each step deep-links to the exact screen and ticks off automatically.

## 6. Journal history

Entries open as a full-page notepad view (date, your words, room to read and edit) instead of a cramped dialog.

## Technical notes

- Check-in capture: extend `check_ins` with `wellbeing_1_5`, `energy_band`, `sleep_band` and a `context_answer` field; keep existing columns writing as they do so history and therapist views stay intact.
- `src/pages/CheckInFlow.tsx`: replace the fixed 0-4 step index with a question-queue driven by prior answers; accept prefill params from the quick card and update the existing row rather than inserting a second one.
- `src/components/dashboard/QuickCheckInCard.tsx`: pass current selections through to `/check-in`.
- `supabase/functions/reflect-on-checkin`: returns the Today's Reflection plus one concrete tool route.
- Tool links resolve through `src/lib/toolRoutes.ts` so every recommendation lands on the exact tool.
- `supabase/functions/generate-todays-focus`: drop the `when` slotting, allow 3-6 actions, keep the 10-day repeat guard.
- Progress rebuild: new `useTrackData` hook doing period-over-period comparison; `Growth.tsx` reduced to the four sections; retire the now-unused Growth cards.
- `useFirstDayChecklist.ts`: new step list with routes to tone settings, reminders, focus, check-in, tools.
- Journal entry route replaces `EntryDetailDialog` usage on the history list.
