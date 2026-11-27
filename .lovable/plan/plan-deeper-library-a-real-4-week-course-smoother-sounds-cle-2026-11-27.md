# Plan: deeper Library, a real 4-week course, smoother sounds, cleaner screens, honest Progress

Done in phases, one after another, each checked on a phone-sized screen before moving on.

## 1. Quick fixes from your screenshots
- **History filters (image 1):** replace the three rows of pill buttons with one neat, scrollable row of tabs on a single line, with the selected one clearly highlighted.
- **Toolkit switcher (image 2):** turn Quick relief / Daily practice / Sounds into three equal, evenly spaced tabs with a short label each, nothing wrapping onto odd lines. (The "Tell us briefly what you're going through" box in your screenshot is already removed in the latest preview; the live site will lose it once you publish.)
- **Landing page selector (image 3):** make the three choices look like obvious buttons to tap (outlined cards with a clear selected state and a small "Choose one" hint above), keeping the existing wording.

## 2. Sounds
- Fix the fireplace track (check the file plays and is really a fireplace; regenerate it if not).
- Stop the pause-and-restart gap: loop the sounds seamlessly with a soft crossfade so they play continuously until you cancel.

## 3. Daily practice voice
- Daily practice exercises use the same warm narrator as the Library guides (saved once and replayed), with the device voice only as backup.

## 4. Library: themed collections and proper programmes
- New collections: Self-worth, Trauma, Grief, Relationships (expanded), and "Pressure and modern life" built from your list (fear of failure, people-pleasing, perfectionism, rest guilt, decision fatigue, burnout, feeling behind, future anxiety, boundaries, starting again after setbacks, and the rest).
- Each topic gets a longer, detailed read (roughly 8–12 minutes): what it is, why it happens, how it shows up, things to try, a short exercise, and when to get more support.
- Programmes section redesigned like a real library shelf: larger course covers, length, what you will learn, number of weeks and lessons, and a detail page before starting.

## 5. A real 4-week course in My programme
- First full course: "Easing pressure and overwhelm" — 4 weeks, 5 days a week.
- Each day: a short lesson, one practice (timer or checklist), and a small homework task you tick off or write about.
- Weekly check-in at the end of each week, progress showing week and day, resuming exactly where you stopped.
- Completion certificate on finishing (downloadable, with your name and date), only when every day is actually done.
- I will walk through the whole course end to end with a test account.

## 6. Moments and Quick relief
- New Moments and Quick relief exercises for the topics in your list (for example: fear of failure, saying yes when you mean no, mental overload, rest guilt, feeling stuck, starting again).
- Each Moment is focused on helping in that moment: what's happening, one calming step, one practical step, then an optional reflection. Less text, clearer steps, each with its own photo (no repeats).

## 7. Settings: personalised suggestions
- Add a clearly labelled "Personalised suggestions" switch in Settings (on the main settings page, not buried), with a plain explanation of what it uses and that it can be turned off.

## 8. Progress: summary and "Your life" only from real things you've said
- Summary and Your life stay hidden, with a friendly "keep checking in" message, until there is enough real information.
- Each section only shows things you actually wrote or said (check-ins, moments, journal), not just which features you used:
  - What seems to affect how you feel
  - What helps you recover
  - How things are changing
  - What's going well
  - What you've been through
- Each item needs at least two dated mentions and is worded tentatively ("you've mentioned…").
- Tidy layout: one section per card, stacked, consistent headings.
- Fix the mood chart so dates, scale and lines read correctly.

## Technical details
- Gapless audio: Web Audio API buffer looping (or dual-element crossfade) in `SleepSounds.tsx`; verify `fireplace.mp3` (same byte size as other new tracks — will check it's not a duplicate).
- Practice narration reuses the `guide-narration` function and private cache.
- New course stored in existing `tracks`/`modules` tables (data inserts), with daily homework completions in existing completion tables; certificate generated client-side as PDF.
- New guides added to `src/config/libraryGuides.ts` with new categories; Moments built on `GuidedStepsMoment`; new photos via image generation.
- Personalisation toggle surfaces `ai_personalization_enabled` in the Settings page.
- Progress evidence rules in a shared helper with tests (minimum two dated mentions, user-written text only); chart axis/date fix in `MoodTrendChart.tsx`.
- New content English first; other languages fall back to English until translated.
