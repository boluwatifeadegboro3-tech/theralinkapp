# One toolkit, a check-in that concludes, and a Thera that listens

## 1. Toolkit: one place, two clear halves

- Exercises and Skills stay on one Toolkit page but are no longer both shown at once. A simple switch at the top ("Exercises" / "Skills") shows one at a time, each with a one-line explanation: exercises are one-off things to do in a hard moment; skills are things you practise again so they get easier.
- The dashboard shows a single "Toolkit" tile (evidence-based exercises and coping skills). The separate "Toolkit · Tools" and "Toolkit · Skills" tiles are removed; old links still land on the right half.
- "Tell us what you're going through" searches both halves and returns whichever fits what was written — an exercise, a skill, or both — each labelled so it is obvious which it is.
- Results stay put: after opening a suggestion and coming back, the written text and the suggested list are still there, with anything already opened marked, so the next one can be started straight away.

## 2. Guided track lesson screen

- Tidy the lesson header: track name, module and lesson position on one calm line instead of the cramped three-column block, with the timing chip aligned beside it and the back link on its own row.
- Consistent spacing and type for lesson sections so long reads are easy to follow.

## 3. Check-in reaches a conclusion, then asks the quick ones

- The conversation now closes itself. When Thera has enough, it says plainly what it heard ("I hear you…") and names what is left to do, instead of dropping straight into the scales.
- Only then does the short "A couple of quick ones" step appear, framed as the last bit before suggestions.
- Everything written or selected during the conversation is recorded and carried into progress and history — nothing typed is dropped.

## 4. After the check-in

- Remove the "Your check-in is saved" strip and the WHO-5 prompt from the result screen (saving still happens quietly, and the wellbeing measure stays available elsewhere).
- What stays and leads: "What I heard" — Thera explaining back what the person is feeling, warm and specific to their words.
- Beneath it, steps that help: real-life actions with a realistic time on each, plus Theralink things (an exercise, skill, read or track) where they fit.

## 5. Talk to Thera about this

- The handoff opens Thera in a listening posture: it reflects what was just shared and invites more, rather than summarising like a report or immediately giving advice.
- Thera's instructions for this entry point prioritise understanding and comfort first, suggestions only once the person feels heard.

## Technical notes

- Toolkit: view switch in `src/pages/Toolkit.tsx` (`?view=exercises|skills`), `NeedFinder` searches `TOOL_INDEX` plus a new skills index and tags each result; finder state persisted per page in sessionStorage so back restores it.
- `BetweenSessionGrid.tsx`: merge the two tiles into one `/toolkit` tile.
- Check-in: add a closing turn in `converse-checkin` / `CheckInFlow` before the `scale` phase; `Step5.tsx` drops the saved-strip and validated-check blocks.
- Thera handoff: change the priming message and system context used when arriving from a check-in.
- Track lesson header in the module view component only — no curriculum changes.

## Verification

- Toolkit: switch halves, search a feeling, open a suggestion, go back and confirm the list is intact.
- Run a check-in end to end: conversation concludes, quick ones follow, result shows only "What I heard" plus timed steps; entry appears in history and progress.
- Open "Talk to Thera about this" and confirm the opener listens rather than reports.
