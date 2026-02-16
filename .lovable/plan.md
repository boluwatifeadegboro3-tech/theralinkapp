

# Fix AI Chat Scrolling + Add Customizable Option to Situation Picker

## Issue 1: AI Chat Not Scrollable

**Root cause**: The `AIAnalysisPhase` component (line 130) uses `<div className="flex flex-col h-full">` but the parent container on line 297 of `SpiralSessionModal.tsx` conditionally applies `overflow-hidden flex flex-col` only when `phase === 'ai-analysis'`. The issue is that `h-full` on the AIAnalysisPhase resolves to the height of the `flex-1` parent, but the progress dots bar (lines 280-294) is also rendered during the `ai-analysis` phase, consuming vertical space without the chat layout accounting for it.

**Fix**:
1. Hide the progress dots during `ai-analysis` phase (add `phase !== 'ai-analysis'` to the condition on line 280)
2. Change `AIAnalysisPhase` root from `h-full` to use absolute positioning or explicit height calculation so the messages area can properly scroll
3. Specifically, ensure the messages container (`flex-1 overflow-y-auto`) has a concrete height constraint by making the parent a proper flex column with `min-h-0` on the flex-1 child (this is a common flexbox overflow fix -- `flex-1` children need `min-h-0` to allow shrinking below content size)

**Changes in `AIAnalysisPhase.tsx`**:
- Line 130: Keep `flex flex-col h-full`
- Line 173: Change messages container from `flex-1 overflow-y-auto px-6` to `flex-1 overflow-y-auto px-6 min-h-0`

**Changes in `SpiralSessionModal.tsx`**:
- Line 280: Add `phase !== 'ai-analysis'` to hide progress dots during chat
- Line 297: Add `min-h-0` to the flex-1 container: `flex-1 min-h-0 overflow-hidden flex flex-col`

## Issue 2: Customizable Option in "What's happening right now?"

The "Something else..." option already exists in the situation picker. The user wants a more prominent/clear custom option. Based on context, this is about ensuring the custom text input leads to the AI-powered analysis (which was already built as `CustomSituationAI.tsx`).

**Current state**: The `SITUATIONS` array already has `{ id: 'custom', label: 'Something else...', emoji: 'pencil' }` as the last item. When selected, it shows a textarea. When submitted with text, it routes to `custom-ai` phase which calls AI for personalized analysis.

**Enhancement**: Make the custom option visually distinct from the other buttons so it's clearly a "write your own" option, and ensure the flow works end-to-end.

**Changes in `SituationalPhase.tsx`**:
- Style the "Something else..." button differently (dashed border, slightly different visual treatment) to make it stand out as a customizable/write-in option
- Add a subtle helper text like "Describe your situation in your own words"

## Summary of All Changes

| File | Change |
|------|--------|
| `AIAnalysisPhase.tsx` | Add `min-h-0` to messages container for proper flex overflow |
| `SpiralSessionModal.tsx` | Hide progress dots during `ai-analysis`; add `min-h-0` to flex-1 wrapper |
| `SituationalPhase.tsx` | Style the custom/"Something else..." button distinctly with dashed border |

