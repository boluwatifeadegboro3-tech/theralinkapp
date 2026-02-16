

# Fix: Restore Full Process After Custom AI Analysis

## Problem

When a user selects "Something else...", writes their situation, and receives AI guidance via `CustomSituationAI`, pressing "Continue" skips the breathing/grounding exercise (protocol phase) and the thought dump phase entirely.

This happens because `handleCustomAIContinue` on line 165 of `SpiralSessionModal.tsx` goes directly to `regulate` instead of `protocol`.

## Current Flow (Broken)

```text
situational --> custom-ai --> regulate --> tag-exit --> time-horizon --> ...
                              ^
                              Skips protocol (breathing) and dump (venting)!
```

## Expected Flow (After Fix)

```text
situational --> custom-ai --> protocol --> dump --> regulate --> tag-exit --> ...
                              ^
                              Breathing exercise runs as normal
```

## Fix

**One line change** in `SpiralSessionModal.tsx`, line 165:

Change:
```typescript
const handleCustomAIContinue = useCallback(() => {
  setPhase('regulate');
}, []);
```

To:
```typescript
const handleCustomAIContinue = useCallback(() => {
  setPhase('protocol');
}, []);
```

This routes the user into the protocol phase after custom AI analysis. The protocol uses the `custom` situation type which maps to the "General Support" 5-stage grounding exercise already defined in `SITUATION_PROTOCOLS`. After the protocol completes, the existing `handleProtocolComplete` logic naturally continues to the dump phase, then regulate, and so on -- the full normal process.

No other files need to change.
