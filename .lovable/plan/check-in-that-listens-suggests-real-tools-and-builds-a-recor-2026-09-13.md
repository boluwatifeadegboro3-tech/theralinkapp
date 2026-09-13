# Check-in that listens, suggests real tools, and builds a record

The check-in already asks you to set your focus areas first and already talks to you one question at a time. What is missing is depth: the suggested steps can only point at a small fixed set of places, so guided tracks and most toolkit items never get recommended, and History is a list of entries rather than a record of how you have been.

## 1. Suggest tools and guided tracks where they actually fit

- Widen what both Today's Focus and the post check-in steps are allowed to recommend: the full toolkit (tools and skills), the guided tracks, the library reads, journal, evening ritual, Thera, and therapist support - not just the handful of calming moments allowed today.
- Each suggestion says what it is and roughly how long it takes, so a two-minute breathing tool is never confused with a multi-week guided track.
- Recommend a guided track only when the same theme keeps coming back or the person describes something ongoing, never as a quick fix in a hard moment.
- Every recommended destination is checked against the real list of pages before it is shown, so no suggestion can lead nowhere.

## 2. Questions shaped by focus areas, every time

- Before the first question, if there are no focus areas yet, the check-in takes the person to set or write them, then returns and starts.
- The conversation is given the current focus areas, what was said in recent check-ins, the time of day, and how things have been trending, and each follow-up question is drawn from the person's own words.
- Updating focus areas mid-journey applies immediately on the next check-in, with no stale question carried over.
- Everything the person wrote or selected is tracked as a separate concern, and the conversation does not finish while a concern has gone unacknowledged.

## 3. Steps after the check-in cover everything raised

- At least one step for every concern, mixing real-life actions with Theralink tools, skills, tracks, and reads.
- Each step briefly says why it fits what was said.
- Steps respect the local time, so nothing suggests daylight or outdoor activity in the middle of the night.
- Everything is saved before the steps appear, so a slow or failed suggestion can never lose the conversation.

## 4. History becomes a record, not a list

- Keep the four kinds separate (check-in, journal, reflection, evening ritual) and keep their distinct cards.
- Add a summary strip above the list: how the last weeks have gone, the feelings and situations that keep returning, and the actions that were marked helpful most often.
- Each check-in card shows a short grounded takeaway from that conversation, the concerns discussed, what was suggested, what was completed, and whether it helped.
- Opening a check-in shows the full conversation, the plan saved that day, and links to what was completed.
- Cross-link History and Progress so the same evidence appears in both, with no numbers that are not backed by saved entries.

## Technical notes

- Extend `ALLOWED_ROUTES` in `personalize-checkin-next-steps` and the deterministic candidates in `src/lib/checkin/nextSteps.ts` to cover `/tracks`, toolkit and skill routes from `src/lib/toolRoutes.ts`, and `/library`; validate every AI-returned route against that map, as now.
- Pass track eligibility (recurring themes, focus areas) into the same function so long-form suggestions are gated, not random.
- Apply the same route widening to the Today's Focus plan generation so both surfaces recommend from one catalogue.
- Keep the existing focus gate and concern-coverage contract in `converse-checkin`; no new conversation system.
- History summary strip reads from existing check-in, tool-entry, and action-completion tables through the current progress aggregation hook; no schema changes.

## Verification

- Run the check-in with no focus areas, with several, and after changing them mid-way.
- Confirm every written or selected concern gets at least one step, and that track suggestions appear only for recurring themes.
- Confirm every suggested destination opens, and back returns to the plan.
- Check History for the summary strip, distinct cards per kind, and correct detail views.
