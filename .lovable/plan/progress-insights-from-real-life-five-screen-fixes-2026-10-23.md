# Progress insights from real life + five screen fixes

## 1. Progress: "What keeps showing up", "Going well", "What's changing", "What helps"
Today these are built mostly from tags, mood numbers and which app tools were used. Change them to come from what the person actually wrote.

- Gather the person's own words from the last 30 days: check-in notes, focus-area details, moment write-ups (Anxious, Numb, Far away, Overthinking, etc.), reflections, evening ritual, "how did that feel" answers after actions, and the activities in "Your usual day".
- A new server-side insight step reads those words (never sent from the browser with keys) and returns, per section, short items that each quote or name the real thing the person mentioned, plus how often and when it came up.
  - Patterns: recurring people, places, times, situations and worries, including links they may not have spotted (e.g. "Sunday evenings and work emails came up together 4 times").
  - Going well: real-life things that were present on steadier days (a walk, calling a sister, finishing a task) and things that eased.
  - What's changing: what appears more or less often versus the previous 30 days, in their words.
  - What helps: a mix of real-life things they said helped and Theralink activities they rated as helpful afterward, each labelled "In your life" or "In Theralink".
- Evidence rule: every item must carry its source count and dates; anything without at least 2 mentions is dropped. No invented causes, scores or streaks. If there isn't enough writing yet, the section says so plainly instead of guessing.
- Results are saved per person for the day so the page loads fast and doesn't change on every visit; refreshed after new writing.
- Falls back to the current evidence-based version if the insight step is unavailable (e.g. out of AI credits).

## 2. Moment writing used as context
- Everything written in any moment is saved with the moment name and fed into: Progress insights (above), Thera, Today's Focus suggestions and the next check-in question, only when relevant to what they're doing.

## 3. Saved Work icon (image 1)
- Replace the star/sparkle icon on every Saved Work item (and the "Pick up where you left off" card) with the Theralink logo at that same size.

## 4. Reading "Try ..." buttons (images 2 and 3)
- Each reading's button opens its exact exercise instead of the general Toolkit: Thought Challenger, Leaves on a Stream, TIPP, activity log, energy audit, worry time, inner critic, and the rest. Any exercise without its own page gets one opened directly inside Toolkit with that exercise already started.

## 5. Reading page header (image 4)
- Remove the duplicate "Back to Programs" under the top bar. Top bar becomes "Cancel" (returns to where you came from); a "Go back" button sits at the bottom of the reading.

## 6. Cold reset step 3 (image 5)
- "Long slow breaths out" shows an expanding/shrinking breathing circle (in 4, out 6) with "Breathe in / Breathe out" text, instead of the big countdown number. Steps 1 and 2 keep their timers.

## Technical details
- New edge function `progress-insights` (Lovable AI, `openai/gpt-6-astra` via Responses, streamed, strict JSON schema), with ownership check via JWT and RLS reads; cache table `progress_insight_cache` (user_id, day, payload) with RLS + grants.
- `useProgressStory.ts` merges cached AI items, keeping existing deterministic items as fallback; 402/429 handled per gateway rules.
- `libraryGuides.ts` `tryIt.to` → specific routes via `appRoutes`; `Library.tsx` header change.
- `ColdReset.tsx`: breathing circle for the `exhale` step, respecting reduced motion.
- `Saved.tsx`: logo image instead of `Sparkles`.
- Verify with build, tests and a Playwright pass on Saved, a reading, Cold reset and Progress.
