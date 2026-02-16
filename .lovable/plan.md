

# Plan: Scrollable Spiral Phases + Custom Situation AI Analysis

## Overview

Two changes to the "I'm Spiraling" system:
1. Make all phases scrollable so content is never cut off on smaller screens
2. Add a custom "Something else..." option to the situation picker that lets users describe what's happening, then sends it to AI for personalized analysis and guidance

---

## Part 1: Make All Phases Scrollable

Several phase components use `h-full` with centered content but lack `overflow-y-auto`, causing content to be cut off on smaller screens. The fix is to add `overflow-y-auto` to each phase's root container.

### Files to update:

| File | Current Issue | Fix |
|------|--------------|-----|
| `InterruptPhase.tsx` | `h-full` no scroll | Add `overflow-y-auto` |
| `RegulatePhase.tsx` | `h-full` no scroll | Add `overflow-y-auto` |
| `TimeHorizonPhase.tsx` | `h-full` no scroll | Add `overflow-y-auto` |
| `ExitScreen.tsx` | `h-full` no scroll | Add `overflow-y-auto` |
| `FollowUpScheduler.tsx` | `h-full` no scroll | Add `overflow-y-auto` |
| `ReflectionCapture.tsx` | `h-full` no scroll | Add `overflow-y-auto` |
| `SituationProtocol.tsx` | `h-full` no scroll | Add `overflow-y-auto` |
| `TagExitPhase.tsx` | Already has scroll on list | Add to root container too |
| `DumpPhase.tsx` | `h-full` no scroll | Add `overflow-y-auto` |

Also add bottom padding (`pb-8`) to phases that lack it, ensuring content doesn't sit flush against the modal bottom on mobile.

The modal container in `SpiralSessionModal.tsx` line 274 already handles overflow for most phases (`overflow-y-auto pb-8`). We'll ensure each phase's inner container cooperates with this.

---

## Part 2: Custom Situation with AI Analysis

### Current Behavior
When users tap "Something else..." in the situation picker, they see a text input and a "Continue" button. Submitting routes them through the standard `custom` protocol (generic 5-stage grounding).

### New Behavior
After the user types their custom situation and submits:
1. Route to a new **AI-powered analysis screen** instead of the generic protocol
2. AI reads what they typed, analyses the situation, and provides personalized guidance with actionable steps based on the program's methodology
3. User can then chat with Thera about it (reusing existing `AIAnalysisPhase`)
4. After finishing, they continue to the regulate phase as normal

### Implementation

**A. Update `SituationalPhase.tsx`**
- When `custom` is selected and the user submits text, pass the custom description to `onSelect('custom', description)`
- This already works -- no change needed here

**B. Update `SpiralSessionModal.tsx` flow**
- When `situationType === 'custom'` and a `customSituation` exists, skip the generic protocol and go directly to a new AI analysis phase
- Modify `handleSituationSelect` to route custom situations with text to AI analysis

**C. Create new `CustomSituationAI.tsx` component**
A new phase component that:
1. Shows a brief "Analysing..." loading state
2. Sends the user's custom description to the `spiral-chat` edge function with `mode: 'custom-analysis'`
3. Displays the AI's personalized analysis with actionable steps
4. Offers two buttons: "Talk to Thera" (opens chat) and "Continue" (proceeds to regulate phase)

**D. Update `spiral-chat` edge function**
- Add a new `mode: 'custom-analysis'` branch
- System prompt tells AI to: analyze the user's situation, identify what they're going through, and provide 2-3 personalized steps from the program's methodology (grounding, naming emotions, reframing, action steps)
- Uses the same user context (profile, check-ins, spiral history) for personalization

### Flow Diagram

Current custom flow:
- Situation picker -> "Something else..." -> type text -> Continue -> Generic 5-stage protocol -> Dump phase

New custom flow:
- Situation picker -> "Something else..." -> type text -> Continue -> AI Analysis screen (personalized guidance) -> Option to chat with Thera OR continue -> Regulate phase

---

## Technical Details

### New file: `src/components/emergency/spiral-v2/CustomSituationAI.tsx`

```typescript
// Props: customSituation (string), onContinue (to regulate), onTalkToThera (to AI chat)
// - Calls spiral-chat with mode 'custom-analysis'
// - Shows loading dots, then renders AI response
// - Two action buttons at bottom
// - Fully scrollable container
```

### `SpiralSessionModal.tsx` changes (lines 91-99)

```typescript
const handleSituationSelect = useCallback((situation: SituationType, customDescription?: string) => {
  sessionRef.current.situationType = situation;
  sessionRef.current.customSituation = customDescription || null;
  if (situation === 'suicidal') {
    setPhase('crisis');
  } else if (situation === 'custom' && customDescription?.trim()) {
    // Custom situation with description goes to AI analysis
    setPhase('custom-ai');
  } else {
    setPhase('protocol');
  }
}, []);
```

New phase type `'custom-ai'` added to the phase union. New handler for transitioning from custom AI to Thera chat or regulate phase.

### `spiral-chat/index.ts` changes

Add a `custom-analysis` mode with a tailored system prompt:

```
You are Thera. The user is going through something and described their situation.
Analyze what they're experiencing and provide:
1. A brief acknowledgment of their situation (1-2 sentences)
2. 2-3 concrete, immediate steps they can take based on the program's approach:
   - Grounding/body regulation
   - Naming and reframing the emotion
   - One specific action for the next 10 minutes
Keep it under 200 words. Be warm but action-oriented.
```

---

## Summary of Changes

| Change | File | Purpose |
|--------|------|---------|
| Add `overflow-y-auto` to all phase containers | 9 phase files | Ensure scrollability |
| Add `CustomSituationAI.tsx` | New file | AI analysis for custom situations |
| Update modal routing | `SpiralSessionModal.tsx` | Route custom situations to AI |
| Add `custom-analysis` mode | `spiral-chat/index.ts` | Tailored AI prompt for custom situations |
| Update types | `types.ts` | Add `'custom-ai'` phase type |

