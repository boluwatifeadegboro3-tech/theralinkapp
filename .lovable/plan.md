# Sticky check-in, seven new Moments, time-aware focus, roomier landing

## 1. Quick check-in stays "logged" until tomorrow

Today the "Logged for today." state only lives in component memory, so it disappears on refresh.

- On mount, look up whether a check-in already exists for today. If it does, show the logged state straight away (mood face + topics summarised, "Add more detail" link).
- Keep that state for the rest of the calendar day; the full card returns the next day.
- "Add more detail" opens the check-in flow in edit mode for today's entry (`/check-in?entry=<id>`) and updates that record instead of creating a second one. The full check-in page pre-fills mood, stress and topics from it and saves with an update.
- Streaks, progress and the focus plan keep reading one entry per day, so nothing double-counts.

## 2. Seven new Moments, built from the PDF

Each becomes its own screen with its own palette, tools and voice — nothing reused between them. Added as real routes and wired into the Right Now grid (replacing today's placeholders that point at older flows).

| Moment | Feel | Tools |
| --- | --- | --- |
| I can't sleep | Midnight navy, soft stars | 4-7-8 sleep breath, brain dump, slow body scan |
| I feel numb | Muted warm grey | Notice one thing you see / feel / hear, open input |
| I'm feeling anxious | Steel blue | Three-step inquiry: name it, now-or-later, four breaths |
| I'm overthinking | Deep amber with expanding rings | Capture the looping thought, then 60-second circuit break |
| I'm feeling low | Deep indigo, lightening downward | Name today's weight, one small act of care, write what would help |
| I'm lonely | Warm cream-amber | Unsent letter (primary), one real-world connection nudge, honest Thera framing |
| My body feels panicky | Deep teal with pulse rings | Cold water, feet into floor, longer exhale — strict order |

Every screen carries the exact lines from the PDF (witness line, closing line), a "Talk to Thera" route, its own secondary action, and the crisis link. Completion logs to saved work the same way existing Moments do.

## 3. Right Now grid update

Re-point the seven tiles to their new dedicated routes, keep the focus-area and usage-based ordering, and make sure the sleep tile surfaces first late at night.

## 4. Today's Focus becomes time-aware

Actions that can only be done in daylight (walks outside, calling someone, errands, sunlight) will no longer be offered at night.

- Tighten time-band tagging in the action library so off-app daytime actions are day-only.
- At night the plan draws from quiet, indoor, in-app appropriate actions (breath, writing, body scan, listening) and the wording softens accordingly.
- Fallback picks respect the same rule, so a late-night plan never slips a daytime task in.

## 5. Landing pages: more air

Both the client and therapist views get a spacing pass — larger section padding, more room between blocks, wider gaps in grids, shorter stacked content per screen, and a calmer rhythm on mobile. Copy and structure stay as they are; this is breathing room only.

## Technical notes

- Check-in: today-lookup + edit mode in `QuickCheckInCard.tsx` and `CheckIn.tsx` (update path alongside the existing insert).
- Moments: seven new pages under `src/pages/moments/`, lazy routes in `App.tsx`, entries updated in `MomentsGrid.tsx`.
- Time-awareness: `time_bands` handling in the `generate-focus-plan` edge function plus the action library rows it reads.
- Landing: spacing-only edits across the editorial landing sections.
