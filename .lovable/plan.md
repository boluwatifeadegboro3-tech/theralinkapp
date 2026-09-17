# Stabilise the landing switch, tour, and Today’s Focus

## 1. Fix the intermittent landing-page switch distortion
- Give the “I’m a therapist / I want to improve my wellbeing” selector a fixed, responsive height and clipped two-column layout.
- Keep both choices inside equal-width bounds so neither selected state can expand over the other or stretch vertically.
- Preserve the existing wording, colours, and audience-switching behaviour.

## 2. Make the tour lighter and less intrusive
- Replace the large boxed tour panel with a compact, unframed annotation beside the highlighted feature.
- Keep only the essential title, short explanation, progress, close, back, continue, and open-feature actions.
- Constrain and reposition the annotation at viewport edges so it never covers or distorts the highlighted feature on phone, tablet, or desktop.
- Keep the existing once-only behaviour and resume position when someone visits a feature and returns.

## 3. Remove “What Thera remembers”
- Remove the “What Thera remembers” tile from Everyday support.
- Remove its visible facts panel from the Memory screen, while leaving the remaining personal history, captured moments, and recurring themes intact.
- Remove now-unused presentation code without changing how check-ins, reflections, or progress are saved.

## 4. Fold therapist account security
- Change therapist Settings so only Danger zone starts open; Account security and every other section start folded.

## 5. Stop Today’s Focus changing when returning
- Do not mark a recommendation complete merely because its feature was opened; completion should happen only after the person actually finishes or explicitly taps Done.
- Preserve the current Today’s Focus content and dimensions while navigating away and back, then refresh quietly without replacing it with a temporary loading state.
- Keep back-navigation at the saved dashboard position without repeated scroll corrections after the layout is already stable.

## Verification
- Reproduce the landing selector repeatedly at mobile and desktop widths and confirm it never stretches or overlaps.
- Replay both client and therapist tours and verify every annotation stays compact, highlights the correct feature, and resumes correctly after returning.
- Confirm “What Thera remembers” is no longer visible, therapist Account security starts folded, and other Memory content remains available.
- Open a Today’s Focus activity, return without completing it, and confirm the card, action status, and scroll position do not jump or change.
- Run the focused tour and Today’s Focus tests, type checks, and formatting checks.
