# Fix moment layouts, breathing motion, and the quick check-in ending

## What will change

### Overthinking moment
- Keep the expanding-ring idea, but contain it as subtle background decoration so it does not run through the writing box or controls.
- Give the page enough bottom space and responsive stacking so the two action buttons and crisis link never overlap on short phones.
- Preserve the current writing, circuit-break, Thera, journal, and reflection flow.

### Anxiety breathing step
- Replace the delayed interval switch with an explicit inhale/exhale animation that begins visibly as soon as the breathing step opens.
- Keep the instruction, circle size, and breath count synchronized through all four complete breaths.
- Respect reduced-motion settings while still changing the written breathing instruction clearly.

### Quick check-in
- Remove “What would help right now?”, its choices, and the “More detail” link.
- Add a clear full check-in invitation explaining that it gathers more detail and contributes richer information to Progress, with one direct “Start full check-in” action.
- Carry any mood, topic, sleep, and energy answers already selected into the full check-in so users do not repeat themselves.
- Remove the obsolete need-choice draft and save handling while keeping quick check-ins saving normally.

## Validation
- Check the overthinking and anxiety screens at the current phone size and on desktop, including short-height screens.
- Confirm the breathing circle moves immediately on inhale and completes four correctly counted breaths.
- Confirm the quick check-in saves without the removed field and its full check-in action opens in one tap with selected answers preserved.

## Technical details
- Scope is limited to the affected moment screens and quick check-in presentation/state; no database changes are needed.
- Existing safety routing and the crisis resource link remain unchanged.
