

# Show Welcome Modals Only Once

## Current behavior
- **GettingStartedChecklist** (client welcome): Shows for new users (< 14 days), dismisses to a pill, then the pill can be dismissed permanently. But the modal itself re-shows on every visit until the pill is dismissed — it effectively shows twice (modal → pill).
- **TherapistOnboardingTour**: Shows up to 3 times (`MAX_SHOWS = 3`) via a counter in localStorage.

## Desired behavior
Both modals should show exactly **once** per user, then never again.

## Changes

### 1. `GettingStartedChecklist.tsx`
- When the modal is shown for the first time, immediately set `WELCOME_DISMISSED_KEY` to `'true'` so it never appears again
- Remove the pill fallback entirely — no second chance floating button
- Dismissing the modal (via X or backdrop) also permanently dismisses it
- Remove `showPill` state and the pill UI block

### 2. `TherapistOnboardingTour.tsx`
- Change `MAX_SHOWS` from `3` to `1`
- After the tour is shown once, the counter hits 1 and it never shows again

## Files to update

| File | Change |
|------|--------|
| `src/components/onboarding/GettingStartedChecklist.tsx` | Remove pill, auto-dismiss permanently after first show |
| `src/components/therapist/TherapistOnboardingTour.tsx` | Set `MAX_SHOWS = 1` |

