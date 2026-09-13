# A conversational check-in, saved and carried through everything

The check-in stops being a set of screens. It becomes a short conversation with Thera that follows what you're actually dealing with, ends with how you feel and what's changed, and everything you write stays in your history and feeds the rest of Theralink.

## 1. The check-in is a conversation

You open the check-in and Thera asks one question, in plain words, shaped by your focus area, what you've written recently, how your mood has been trending, and the time of day.

- You answer by typing, speaking, or tapping one of a few suggested short answers Thera offers under each question.
- Thera reads your answer and asks the next question from what you actually said — not from a fixed list. If you mention not sleeping, the next question is about sleep. If you mention your sister, the next question is about that.
- Usually three to five exchanges. Thera decides when it has enough and stops — no fixed length.
- One light tap-only moment near the end: how you feel right now, on a simple scale. This is the only non-conversational part, because it's what Progress needs to compare days.
- Thera never diagnoses, never predicts, never gives a severity. If anything concerning comes up, the existing crisis support path opens exactly as it does today.

At the end Thera says back, in two or three sentences, what it heard — built from your words, not a template.

Then the part that already works stays exactly as it is: the actions, marking them done, "Done for today", how that felt, and what you'd like to do next.

## 2. It always saves

A completed check-in is written the moment Thera finishes the conversation, before the actions appear — so the actions loading or failing can never lose what you wrote. You see "Saved to your history."

Every question Thera asked and every answer you gave is kept, so opening the entry later reads back as the conversation you had.

If the AI is unavailable, the check-in still runs on a shorter built-in set of questions and still saves. It never dead-ends.

## 3. Feelings and progress, in the moment

Right after the conversation, before the actions, one quiet line: how today sits against your recent days, in cautious wording — "Lighter than most of this week", "Third heavy day in a row, worth noticing". Never a score, never a trend arrow.

## 4. History is the spine, not a log

Everything saved anywhere — check-ins, journal, reflections, evening ritual, tool entries — lands in one searchable stream, and is actively read back by the rest of the app:

- Thera's opening question each day is built from your last few entries.
- The Progress page's four sections read from the same entries.
- Your therapist's context, where you're connected, reads the same entries.
- Opening an entry shows the full conversation: each question, each answer, what was suggested that day, and what you tried.

## Technical notes

- New edge function `converse-checkin`: takes the transcript so far plus profile context (focus areas, recent `check_ins`, mood trend, recurring tags, time band, tone preferences) and returns the next question, up to four suggested short answers, a `done` flag, and — when done — the "what we heard" summary, mood/stress estimates, feeling tags, themes and body zones. Streams via the Lovable AI Gateway; falls back to `generate-checkin-question` plus the current deterministic question set on any gateway error.
- `CheckInFlow.tsx`: the `flowPath`/`StepIdx` state machine is replaced by a `turns: {question, answer}[]` conversation, plus the single wellbeing/stress tap step and the existing Step 5 result screen. `saveCheckIn()` runs once, on conversation completion, writing `mode: 'flow_v1'`, the scores, tags, `opening_question`/`opening_answer`, and the full transcript into `additional_notes.turns`. `buildNextStepsPlan` + `personalize-checkin-next-steps` + completion/feedback/continue logic stay untouched.
- `check_in_dimensions` and `flag_checkin_risk` keep firing on the same save.
- `useProgressStory` gains a `todayVsRecent()` line consumed by the in-check-in comparison; Progress itself is unchanged.
- `History.tsx` entry detail renders `additional_notes.turns` as question/answer pairs when present, falling back to the current fields.
- No schema changes — `additional_notes` is already JSON.
