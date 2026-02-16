

# Fix: Make All Spiral Phases Actually Scrollable

## Root Cause

The phase containers use `min-h-full` (min-height: 100%), which forces them to be at least as tall as their parent. Since the content never "overflows" the parent, `overflow-y-auto` on the parent container (line 297 of `SpiralSessionModal.tsx`) never activates scrolling.

## Fix

Remove `min-h-full` from ALL phase root containers. Replace with just `flex flex-col` (no height constraint). The parent's `overflow-y-auto pb-8` will handle scrolling when content exceeds the modal height.

## Files to Change

All 11 phase components -- one-line change each:

| File | Change |
|------|--------|
| `SituationalPhase.tsx` (line 31) | `min-h-full` -> remove |
| `InterruptPhase.tsx` | `min-h-full` -> remove |
| `RegulatePhase.tsx` | `min-h-full` -> remove |
| `TimeHorizonPhase.tsx` | `min-h-full` -> remove |
| `ExitScreen.tsx` | `min-h-full` -> remove |
| `FollowUpScheduler.tsx` | `min-h-full` -> remove |
| `ReflectionCapture.tsx` | `min-h-full` -> remove |
| `SituationProtocol.tsx` | `min-h-full` -> remove |
| `TagExitPhase.tsx` | `min-h-full` -> remove |
| `DumpPhase.tsx` | `min-h-full` -> remove |
| `CrisisEscalation.tsx` | `min-h-full` -> remove |

For example, `SituationalPhase.tsx` line 31 changes from:
```
<div className="flex flex-col min-h-full px-6 py-8">
```
to:
```
<div className="flex flex-col px-6 py-8">
```

Same pattern for all other files. No other changes needed -- the parent modal container already has `overflow-y-auto pb-8` which will now work correctly once children can be shorter or taller than the viewport.

