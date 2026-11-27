# Theralink: smoother app, cleaner Toolkit/Library, real courses, and reasons to return

This is a large request, so the work runs in phases. Each phase is finished, tested and saved before the next one starts. Nothing in Today's Focus is removed.

## Phase 1: Smooth loading on phones and tablets
- Measure screen-to-screen changes on a phone and tablet size, and find where the screen flashes, jumps or goes blank.
- Load the next screen early when someone taps it, keep the cream fade between screens, and hold space for cards so they don't jump when content arrives.
- Remove any extra loading layers that stack on top of each other.

## Phase 2: Toolkit cleanup
- One clear selector at the top: Quick relief, Daily practice, Sounds, Saved.
- Move Sleep sounds out of the Library and into Tools (they still play in the background until stopped).
- Rebuild the Toolkit search: it searches names, what each tool is for and "use it when" text, groups results, and has Done, Clear and Cancel.
- Every Quick relief and Daily practice item gets the same card: name, one line on what it is, when to use it, how long it takes, then Start.
- Group items by need (for example "I'm anxious", "I can't sleep", "I'm overwhelmed") and remove repeats.

## Phase 3: Library cleanup
- Check the Library top for repeated topics and merge them into one themed row.
- Short reads are grouped into themed collections (Anxiety, Sleep, Pressure and overload, Relationships, Work and study, Body image and eating, and so on), with no repeated guides.
- Programmes stay as their own tab.

## Phase 4: My programme as a real course
- My programme lists every programme the person has opened at least one page of, with progress for each.
- Tapping a programme continues on the exact page where they stopped.
- Modules get hands-on parts: practice timers, step checklists to tick off, short reflection prompts and progress milestones (for example "Module 2 complete").
- Add or fill out the multi-day journeys: 7 Days to Calm an Overthinking Mind, Building Self Confidence, Breaking the Cycle of Anxiety, Learning to Set Boundaries, Recovering From Burnout, Improving Your Sleep, Understanding Your Emotions, Letting Go of Perfectionism, Becoming More Comfortable With Yourself, Managing Stress Without Shutting Down. Where a similar programme already exists, it is improved rather than duplicated. Each one opens a day at a time.

## Phase 5: Dashboard Moments, Circles, History
- Dashboard Moments: all shown open in a clean, even grid with no hidden or stacked tiles.
- Circles: every topic shows the same number of circle groups, not just one.
- History: Guided reflections get their own section like the rest, and the "All" option is removed.

## Phase 6: Progress and "Your life"
- Reorder Progress into clear sections: Your story, Patterns, What helps, What you've overcome, Your activity.
- Clean up "Your life" so each part has its own spacing and heading and nothing is crowded.

## Phase 7: Reasons to come back (based on real activity only)
- **Today's Focus, more useful:** keep everything that's there. Steps now follow how the person feels and what they wrote: overwhelmed means simplify the day, anxious means a calming exercise, poor sleep means something for tonight, unmotivated means one small starting step.
- **Personal growth story:** a written wellbeing story built only from their own check-ins, Moments and exercises. It covers what they've learned, what seems to trigger certain feelings, what helps them recover, how patterns are changing, which coping tools help most, and what they've got through. It is only shown when there is enough real data.
- **Gentle insights:** occasional observations written as possibilities, never as conclusions. For example: "You seem to feel less overwhelmed on days with a slower morning. Does that fit?" Each insight shows what it's based on, and the person can mark it useful or not.
- **Personal recommendations:** suggest a tool because it helped before, a short read that matches what they're struggling with, a programme that fits their goals, a reflection when a pattern repeats, and a sleep track if nights are often hard. A privacy setting lets people turn personalisation off, and nothing is used for AI training.
- **Moments as a personal history:** quick ways to capture a feeling, something that happened, a hard moment, a thought, or something they're proud of. Situations that keep coming up are noticed and shown in Progress.
- **Continuity:** therapist assignments and Thera show up in the same daily picture. Thera can pick up recent context so people don't have to repeat themselves.

## Rules kept throughout
- Nothing invented: no made-up progress, scores, streaks, causes or patterns. Insights need at least two real dated entries.
- Safety and crisis help stay separate from AI and work the same way every time.
- Nothing is shown side by side on tablet and computer: everything stacks row by row and fills the width.

## Technical details
- Insights and the personal story run on the server through the existing progress-insights function: daily cache, at least two dated mentions required in code, and wording that only suggests. Writing is read through `_shared/moment-writing.ts`.
- Recommendations are scored from helpfulness votes, completions and focus areas. A new consent setting on the profile switches them on or off.
- Programme resume uses saved progress per lesson and page. A new nullable "last position" field is added if one doesn't already exist.
- New interactive lesson blocks (timer, checklist, milestone) are written through `toLessonBlocks`, with accessibility tests for each new control.
- Sleep sounds move into the Toolkit selector, and the shared player is kept.
- After each phase: tests, a build check, and browser checks at 390px and 820px.
