# Resuming: journal, first journey, moments, directory, Thera and therapist setup

## 1. Evening ritual entries look wrong in history
Right now the evening ritual saves as a normal check-in with a raw `evening_ritual` tag and all three questions mashed into one line, so history shows "MOOD CHECK IN / A quiet check in / evening_ritual / What landed today? . Where can you be…".

- Save the ritual with a proper mode so history recognises it, and store the three answers as structured text instead of question+answer concatenation.
- History card: show "EVENING RITUAL" as the eyebrow, a human title ("Closing the day"), the user's own words as the preview, and never render raw tag slugs (`evening_ritual`, `moment_*`) as chips. Same slug-to-label cleanup wherever tags are displayed (journal list, entry detail, progress).

## 2. Journal "Thera suggests"
- Before writing: keep the current varied, rotating prompts.
- After the user finishes writing (on save, or on blur once there is enough text): send the entry to the existing reflection edge function and replace the generic prompt with a suggestion grounded in what they actually wrote, shown under the entry as "Thera noticed…" with one next step.

## 3. Journal history opens like a notepad
Replace the entry dialog with a full-page reading view (`/journal/:id`): date heading, the writing in full at comfortable line length, mood/energy/sleep and tags as quiet footnotes, back returns to the list scrolled where it was.

## 4. "Your first journey" rewritten for new users
New steps, focused on getting real value out of Theralink:
1. Set how Thera talks to you (tone and pronouns)
2. Turn on your daily check-in reminder
3. Do your first check-in
4. Set what you're carrying today (Today's Focus)
5. Try one grounding tool
Copy changes from the current paragraph to a short line about tracking wellbeing from day one. Each step deep-links to the exact screen and ticks itself when done.

## 5. "I'm low" does nothing after filling it in
The Low moment never saves anything and "Just sit here" only shows a quote. Fix so that finishing it:
- saves the weight word, the act of care and what would help as a tool entry plus a check-in signal,
- shows a short response that reflects what they wrote,
- offers next steps (Talk to Thera, a matching tool, back to Home).
Audit the sibling moment pages for the same gap and apply the same completion pattern.

## 6. Find a therapist cards
Show on every card: session format (Online / In person / Both), availability status, and a "Free consultation" badge when offered. Make it obvious the card is tappable (chevron plus "View profile" affordance and clear hover/press state).

## 7. Thera interface clean-up
Tidy the chat screen: single clear header (Thera + history + new chat), the empty state condensed into one block instead of floating stacked lines, tone link moved into a quieter footer position, consistent spacing and a composer that doesn't collide with the bottom nav.

## 8. Between-session setup moves into therapist onboarding
- Remove the "Set how you use Theralink between sessions" banner from the therapist dashboard.
- Make the between-session model and review cadence required fields in the therapist application/onboarding, so the profile can't be submitted without them.
- Existing therapists missing the values are prompted once inside onboarding rather than by a permanent dashboard banner.

## Technical notes
- Evening ritual: set `mode: 'evening_ritual'` on insert and store answers separately; `CheckinCard` already branches on that mode.
- Tag rendering goes through `src/lib/checkin/tagLabels.ts` / `humanLabels.ts` for slug-to-label mapping.
- Journal detail becomes a route in `App.tsx` replacing `EntryDetailDialog` usage.
- Marketplace fields `session_formats`, `free_consultation`, `therapist_available` already exist on the profile and the marketplace RPC.
- Onboarding validation lives in `src/pages/TherapistOnboarding.tsx` (`between_session_model`, `review_cadence`, `boundaries_configured_at`).
