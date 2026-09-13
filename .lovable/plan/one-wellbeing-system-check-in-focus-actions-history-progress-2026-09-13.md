# One wellbeing system: check-in, focus, actions, history, progress

## The goal
Stop treating check-in, Today's Focus, History and Progress as four features. Build one continuous loop: the person checks in, Theralink understands what they said, recommends the smallest useful next step, watches what they report afterwards, and shows them how things are changing over time. Saved data is only the raw material; the value is what Theralink does with it next time.

## 1. One toolkit
- Merge Tools and Skills into a single **Toolkit** section with one entry point and one catalogue. Skills stay distinguishable as "practise again" items, tools as "use now" items, but they live in one place with one search.
- Every item shows, before opening: what it is for, how long it takes, and whether it is a quick reset, a repeatable practice, or a longer read.
- Keep the "Help me find something" / "Explore everything" opening, but power the suggestions from the same recommendation layer the check-in uses, not a separate keyword list.
- Library (reads/tracks) stays separate but is suggestable from the same layer.
- Every page opens at the top on forward navigation and keeps position only on Back.

## 2. Focus areas as the spine
- The check-in starts by confirming what the person is carrying. If nothing is saved, they set focus areas or write their own in their words before the conversation begins.
- Focus areas save automatically, show the correct count, and the check-in adapts immediately after a change with no reload.
- A focus area carries its own record: why it was suggested, when it started, what was tried, what was completed, what the person said afterwards, and whether they want to keep working on it.

## 3. A conversational check-in that leads to action
- One question at a time, in Thera's voice, grounded in the person's focus areas, recent history, time of day and their own words. The first visible question never changes underneath them.
- Free text, choices and voice all accepted; multi-select everywhere; no repeating questions Theralink already has a recent answer to unless enough time has passed or the person signals a change.
- AI breaks down everything written or selected into named concerns. Every concern must be covered by the response — none silently dropped.
- The response is not a report. It names what it heard in plain language, says which single thing is the best place to start and why, and offers the smallest useful step first: a 30-second reset, a 2–5 minute action, a deeper focus area, or human support. Other options sit underneath as "or explore this".
- Each recommendation shows what to do, why it fits what they said, how long it takes, and a Start button.
- After the step: "How are you feeling now?" (Better / A little better / No different / More difficult / Not sure) plus optional words, then Continue with my focus, Get another suggestion, or Come back tomorrow.
- Back from any suggested step returns to the saved plan with completed items marked. Once the plan is finished, the return banner is gone for good.
- Safety wording stays deterministic and separate from AI interpretation.

## 4. One longitudinal record
- Everything meaningful persists and is linked: check-in (quick or full, wellbeing, emotions, energy, sleep, thoughts, stress, context, needs, free text, voice, extracted themes), focus areas, actions attempted and completed, before/after feeling, reported helpfulness, reflections, and the observations derived from them.
- Nothing important lives only in screen state. Records are timestamped and related so Theralink can tell what happened, when, and what happened afterwards.

## 5. History as a record, not a feed
- A summary strip at the top: how the last weeks have gone, feelings and situations that keep returning, and the actions most often marked helpful.
- Below it the entries, still visually distinct by type (check-in, journal, reflection, evening ritual) with their own readers.
- Each check-in card gets a grounded takeaway in the person's own language, the concerns raised, what was suggested, what was completed, and whether it helped.

## 6. Progress rebuilt around the person
Sections, in order, all generated from stored data only:
1. **How you've been** — plain-language recent trajectory against their own baseline and previous period.
2. **What's changing** — meaningful movements in wellbeing, emotions, energy, sleep, stress.
3. **What you've been experiencing** — recurring feelings, situations, body signals, times of day.
4. **What you've been working on** — focus areas and actions over time.
5. **What seems to help** — completed actions tied to the concern they helped, using reported outcomes.
6. **Something worth noticing** — one or two cautious observations.
7. **Month in review** — private, shareable, evidence-backed.
- Day rhythm uses green (steadier), yellow (mixed), red (harder), neutral (activity only), always with text labels.
- No score, no percentage, no gamified streaks, no comparison to other users, no causal claims. When there isn't enough data, say so plainly instead of inventing a trend.

## 7. Progress feeds back
- Recurring themes and previously helpful action types influence the next check-in's questions and the next recommendations — while always letting the person say something different is happening today.

## 8. Tours and loading
- Rebuild the first-run tour separately for clients and therapists: short, one step at a time, each step opening the real thing it describes, shown once and never again after completion or dismissal.
- Fix the slow/unstable initial load and make language switching apply everywhere including accessible labels.

## Technical notes
- Extend the existing conversation and recommendation edge functions and the existing check-in/dimension/action-completion tables rather than creating a second system; add only the smallest new storage needed for focus-area lifecycle, saved recommendations and derived observations, all RLS-scoped to the signed-in person.
- One shared destination catalogue (tools, skills, moments, reads, tracks, Thera, therapist) used by the check-in recommender, Today's Focus and the toolkit finder, with server-side route validation and a deterministic fallback when AI is unavailable.
- Baseline and trend computation derived on read from stored records; observations persisted so Progress and future check-ins agree.

## Order of work
1. Data model and shared catalogue. 2. Check-in conversation, coverage and recommendations. 3. Action outcome capture and the learning loop. 4. Toolkit merge. 5. History. 6. Progress. 7. Tours, load and languages.

## Verification
Authenticated client journey on mobile and desktop: no focus set, several focus areas, mid-journey change, every concern covered, each recommendation opens and returns correctly, outcome captured, entry appears in History with the right card and reader, Progress reflects it, and a second check-in shows the learning. Plus a therapist-account tour pass and a language switch pass.
