
# Plan: Fix Scrollability + Premium Gate for Situation Picker

## Problem 1: Scrolling Not Working

The scrollability changes were added (`overflow-y-auto pb-8`) but aren't working because multiple phase components use `h-full` on their root container. Since the parent in `SpiralSessionModal.tsx` also uses `overflow-y-auto`, having `h-full` on child containers means they match the parent's height exactly -- there's never any overflow to scroll.

**Fix**: Change `h-full` to `min-h-full` on all phase root containers. This lets content expand beyond the parent's height, triggering the scroll behavior.

Files to update (replace `h-full` with `min-h-full`):
- `InterruptPhase.tsx` (line 31)
- `RegulatePhase.tsx` (line 87)
- `TimeHorizonPhase.tsx` (line 27)
- `ExitScreen.tsx` (root container)
- `FollowUpScheduler.tsx` (lines 45, 54)
- `ReflectionCapture.tsx` (root container)
- `SituationProtocol.tsx` (line 50)
- `TagExitPhase.tsx` (line 28)
- `DumpPhase.tsx` (line 50)
- `CrisisEscalation.tsx` (line 37)
- `SituationalPhase.tsx` (line 31)

Also remove `overflow-y-auto` from the individual phase containers since the parent modal container already handles scrolling. Having nested scroll containers causes conflicts.

## Problem 2: Make "What's happening right now?" a Premium Feature

The `SituationalPhase` (situation picker showing panic, relationship anxiety, etc.) needs to be gated for premium users only.

**Approach**: In `SpiralSessionModal.tsx`, when the flow reaches the `situational` phase, check `isPremium`. If the user is not premium, show the `FeatureLimitOverlay` instead of the situation picker. The initial interrupt phase (countdown) remains free for everyone -- only the guided situation selection is gated.

### Changes in `SpiralSessionModal.tsx`:
- In `handleInterruptComplete`, check `isPremium`
- If not premium, set phase to `'limit'` instead of `'situational'`
- The existing `FeatureLimitOverlay` rendering for the `'limit'` phase already handles the upgrade prompt

This means:
- **Free users**: Get the interrupt countdown (grounding) + limit overlay prompting upgrade
- **Premium users**: Get the full flow including situation picker, protocols, AI analysis, etc.

### Technical Details

```
SpiralSessionModal.tsx changes:

// Update handleInterruptComplete (line 87-89)
const handleInterruptComplete = useCallback(() => {
  if (!isPremium) {
    setPhase('limit');
    setCanClose(true);
  } else {
    setPhase('situational');
    setCanClose(true);
  }
}, [isPremium]);
```

## Summary

| Change | Files | Purpose |
|--------|-------|---------|
| Replace `h-full` with `min-h-full` on phase containers | 11 phase components | Enable actual scrolling |
| Remove nested `overflow-y-auto` from phases | 11 phase components | Prevent scroll conflicts with parent |
| Gate situational phase behind premium | `SpiralSessionModal.tsx` | Make situation picker premium-only |
