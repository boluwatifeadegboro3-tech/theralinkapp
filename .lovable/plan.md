# Fix Spiral Flow: Reorder Phases, Conversational AI, and Motivational Exit

## Problems Identified

1. The "What triggered this?" step comes too late -- it should come before the thought dump so the user identifies their trigger first, then talks about it
2. When sharing with Thera, the AI just gives a one-shot analysis instead of having a real conversation with the user
3. The motivational exit screen is not appearing properly

## New Flow Order

```text
interrupt --> regulate --> tag-exit --> dump
                                         |
                              [if shared with Thera]
                                         |
                                    ai-chat (conversational)
                                         |
                                   "I'm okay now" button
                                         |
                                    exit (motivational)
                                         |
                              [if NOT shared with Thera]
                                         |
                                  time-horizon --> exit (motivational)
```

---

## Changes

### 1. Reorder phases in SpiralSessionModal

**File: `src/components/emergency/spiral-v2/SpiralSessionModal.tsx**`

- After regulate, go to `tag-exit` (triggers) instead of `dump`
- After tag-exit, go to `dump` (thought dump)
- After dump:
  - If shared with Thera: go to `ai-analysis` (now a chat)
  - If not shared: go to `time-horizon` then `exit`
- Update phase dots to reflect the new order

### 2. Convert AI Analysis into a conversational chat

**File: `src/components/emergency/spiral-v2/AIAnalysisPhase.tsx**`

Replace the one-shot analysis with an interactive chat:

- Thera opens with a personalized message based on the triggers and thought dump (e.g., "I can see you're dealing with [trigger]. Let's work through this together...")
- User can type responses and have a back-and-forth conversation
- Chat uses the existing `spiral-chat` edge function (normal chat mode, not analysis mode)
- Includes the thought dump and triggers as context in the initial message
- Add an "I'm feeling better" / "I'm okay now" button to exit the chat
- Keep the fallback for when AI is unreachable

### 3. Ensure motivational exit screen always shows

**File: `src/components/emergency/spiral-v2/SpiralSessionModal.tsx**`

- All paths end at the `exit` phase (motivational screen)
- The ExitScreen component already exists and works -- just ensure all routes lead to it
- Remove the direct `onOpenChange(false)` calls that skip the exit screen

### 4. Update edge function for chat context

**File: `supabase/functions/spiral-chat/index.ts**`

- No major changes needed -- the existing chat mode already supports conversation
- The initial message from the frontend will include trigger context

---

## Technical Details

### Files Modified

- `src/components/emergency/spiral-v2/SpiralSessionModal.tsx` -- Reorder phase flow, update phase dots, ensure exit screen is always reached
- `src/components/emergency/spiral-v2/AIAnalysisPhase.tsx` -- Full rewrite into a conversational chat interface with message history, text input, send button, and "I'm okay now" exit
- `src/components/emergency/spiral-v2/types.ts` -- No changes needed (phases already defined)

### No database changes needed

### No new files needed

Users should choose if they want to have a conversation with Thera and the Thera should analyse whatever the users says and respond based on the tone of the user