# Fix the check-in, split the history views, rebuild Progress

## 1. "Could not save" after a check-in

Confirmed cause: the check-in now sends two fields ("what would help right now" and a version marker) that were never actually added to the database — the save is rejected every time with "Could not find the 'needs_help_now' column". The migration file exists in the project but was never applied.

Fix: apply the missing columns, then re-test a full check-in end to end and confirm the entry lands in history.

## 2. Faster questions

Today each question waits for a full AI round trip with nothing on screen.

- The first question is prepared in the background as soon as the check-in page opens, so it's already there when the user starts.
- While the user is typing an answer, the next question is fetched in parallel rather than after they send.
- Switch the conversation to a faster model and cap the reply length.
- Instead of "One moment…", show the answer just given plus a light typing indicator so nothing feels frozen.
- If the AI is slow past ~2.5 seconds, a sensible next question is shown immediately and the AI one replaces it silently if it still arrives.

## 3. Quick check-in bugs and polish

Confirmed bug: on "A couple of quick ones", the sleep question is only shown while it has no answer — so choosing an option makes that question vanish. Fix: once a question is shown in a session it stays visible with the choice highlighted.

Polish for the quick card and the quick questions screen:
- Selected answers stay visible and are re-tappable to change.
- Labels no longer break mid-word ("Strugglin / g").
- Continue is disabled until the required answers exist, with a quiet hint rather than a red error.
- Save failures show what to do next and keep the answers on screen instead of clearing them.
- The dashboard quick check-in keeps its draft when leaving for "More detail" and coming back.

## 4. History: three distinct entry types

Right now check-ins, evening rituals and reflections all render through the same card with only a small label changing, and journal looks nearly identical.

Each type gets its own look and its own information:
- **Check-in** — how you were, the feelings named, and the first line of what you said.
- **Journal** — title and an excerpt of the writing, quiet and text-led.
- **Evening ritual** — its own evening treatment showing the three ritual answers.
- **Reflection** — where it came from (which tool or moment) plus the reflection text.

Filters stay as one compact control. Opening any entry shows a read view built for that type, never "journal entry" at the top of a check-in.

## 5. Progress rebuilt

Replaced, not tweaked. One screen, read top to bottom, four plain answers:

1. **Right now** — one sentence about the last few days, with the days you checked in shown as a simple row of dots rather than a chart.
2. **What's shifting** — two or three plain lines comparing this period with your own period before it (mood, stress, sleep, energy — only those with enough entries).
3. **What keeps coming up** — the feelings, topics and situations you return to, drawn from everything you write anywhere in the app.
4. **What seems to help** — actions, tools and rituals followed by a lift, worded as an observation.

Below that, a quiet list of every day you checked in, tappable through to that entry. Ranges: 7 days, 30 days, 90 days, 1 year. No scores, badges, wheels, locked tiles or nested sections. When there isn't enough yet, the section says so plainly instead of hiding.

## 6. Focus areas

- Remove the "Save changes" button — selections already save on their own; the footer keeps only the live count and a "Done" link back.
- Fix the count on the Profile card: it currently reads an old, unrelated field, which is why it says "1 selected" no matter how many are chosen. It will count the actual selected areas plus any typed-in ones.

## Technical notes

- Migration: `ALTER TABLE public.check_ins ADD COLUMN IF NOT EXISTS needs_help_now text[], ADD COLUMN IF NOT EXISTS dimensions_version smallint NOT NULL DEFAULT 1;` (the rest of `20260912063559` already applied — `check_in_dimensions` exists).
- `supabase/functions/converse-checkin`: move to `google/gemini-3.1-flash-lite`, trim the context payload, support a prefetch call for the opening question.
- `CheckInFlow.tsx`: prefetch on mount, fetch-next-while-typing, timeout fallback to the deterministic question bank; `askSleep` becomes sticky per session (`askedSleep` ref) instead of `sleep === null`.
- History: `CheckinCard` splits into `CheckinCard`, `RitualCard` and `ReflectionCard`, chosen by `categoryFor()`; `JournalEntryPage` picks its header from the same categoriser.
- Progress: rewrite `useProgressStory.ts` to also read `user_tool_entries`, `check_in_dimensions` and reflection modes; `Growth.tsx` rebuilt to the four sections plus the day list; retire `WellbeingWheel`, `WinsCard`, `TrackProgressCard`, `RecoveryCard` and the wellbeing-areas block from this page.
- `FocusAreas.tsx`: drop the submit `Button`, flush pending debounce on unmount; `Profile.tsx` count from `life_experiences` + `custom_focus_areas` instead of `onboarding_goals`.
