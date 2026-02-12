
# Enhance Spiral Flow: Share with Thera, Custom Triggers, AI Analysis, and Motivational Exit

## Overview
Four enhancements to the "I'm Spiraling" flow to make it more supportive and personalized:

1. **Dump Phase** -- Add a "Share with Thera" option alongside "Lock it away"
2. **Tag & Exit Phase** -- Add a free-text input for custom triggers
3. **AI Analysis Phase** -- New phase where Thera analyzes the dump + triggers and gives actionable steps
4. **Motivational Exit** -- Replace the abrupt close with a warm, encouraging closing screen

---

## 1. Dump Phase: "Share with Thera" Button

Currently the Dump Phase ("Get it out of your head") only offers "Lock it away" and "Nothing to say". Add a third option: **"Share with Thera"** that sends the thought dump to the AI for analysis later in the flow.

**File: `src/components/emergency/spiral-v2/DumpPhase.tsx`**
- Change `onComplete` signature to `(text: string | null, shareWithThera: boolean) => void`
- Add a "Share with Thera" button (with a MessageCircle icon) next to "Lock it away"
- "Lock it away" passes `shareWithThera: false`
- "Share with Thera" passes `shareWithThera: true`
- "Nothing to say" passes `null, false`

---

## 2. Tag & Exit Phase: Custom Trigger Text Input

Currently users can only pick from preset tags (Failure, Rejection, Control, etc.). Add a text input so they can describe their trigger in their own words.

**File: `src/components/emergency/spiral-v2/TagExitPhase.tsx`**
- Add a textarea below the tag buttons with placeholder "Or describe what triggered this..."
- 200 character limit
- Pass the custom text along with tags to the parent
- Update `onComplete` signature to include `customTrigger: string | null`

---

## 3. New AI Analysis Phase

When the user chose "Share with Thera" in the Dump phase, insert an **AI analysis phase** between Tag & Exit and the exit screen. The AI receives the thought dump + selected triggers + custom trigger text and returns personalized guidance.

**New File: `src/components/emergency/spiral-v2/AIAnalysisPhase.tsx`**
- Receives: `thoughtDump`, `triggerTags`, `customTrigger`
- Calls the existing `spiral-chat` edge function with a structured prompt
- Shows a loading state ("Thera is thinking...")
- Displays the AI response as actionable steps/guidance
- "Continue" button moves to the exit screen
- Graceful fallback if the AI call fails (shows a generic supportive message and lets them continue)

**Modified: `supabase/functions/spiral-chat/index.ts`**
- Add support for a `mode: 'analysis'` parameter
- When mode is analysis, use a different system prompt focused on:
  - Analyzing the thought dump and triggers
  - Providing 2-3 concrete, immediate steps
  - Keeping tone warm but action-oriented
  - No clinical language

---

## 4. Motivational Exit Screen

Replace the current abrupt modal close when the user says "Yes" (stabilised) with a warm closing screen.

**New File: `src/components/emergency/spiral-v2/ExitScreen.tsx`**
- Shows a heart icon with a motivational message
- Rotating set of encouraging statements like:
  - "You just did something brave."
  - "Coming back from a spiral takes real strength."
  - "You chose yourself today. That matters."
- A subtle affirmation: "This moment passed. The next one is yours."
- A single "Close" button that dismisses the modal
- Auto-dismiss after 8 seconds if user doesn't tap

---

## 5. Flow Updates in SpiralSessionModal

**File: `src/components/emergency/spiral-v2/SpiralSessionModal.tsx`**
- Track new state: `sharedWithThera`, `customTrigger`
- Update phase flow:

```text
interrupt --> regulate --> dump --> time-horizon --> tag-exit
                                                       |
                                          [if shared with Thera]
                                                       |
                                                  ai-analysis
                                                       |
                                                   exit-screen
                                                       |
                                                [if NOT shared]
                                                       |
                                                   exit-screen
```

- Update `handleDumpComplete` to accept the `shareWithThera` boolean
- Update `handleComplete` (from TagExitPhase) to accept `customTrigger`
- After tag-exit, if `sharedWithThera` is true, go to `ai-analysis` phase; otherwise go to `exit-screen`
- The stabilisation question moves into the exit screen flow

**File: `src/components/emergency/spiral-v2/types.ts`**
- Add `'ai-analysis' | 'exit'` to `SpiralV2Phase`
- Add `sharedWithThera` and `customTrigger` fields to `SpiralSessionData`

---

## 6. Save Custom Trigger to Database

**Database Migration:**
- Add `custom_trigger` column (text, nullable) to `spiral_sessions` table

The custom trigger text will be saved alongside `trigger_tags` when the session completes.

---

## Technical Details

### Files Created
- `src/components/emergency/spiral-v2/AIAnalysisPhase.tsx` -- AI-powered analysis screen
- `src/components/emergency/spiral-v2/ExitScreen.tsx` -- Motivational closing screen

### Files Modified
- `src/components/emergency/spiral-v2/types.ts` -- New phases and session data fields
- `src/components/emergency/spiral-v2/DumpPhase.tsx` -- "Share with Thera" button
- `src/components/emergency/spiral-v2/TagExitPhase.tsx` -- Custom trigger text input
- `src/components/emergency/spiral-v2/SpiralSessionModal.tsx` -- New phase routing and data flow
- `src/components/emergency/spiral-v2/index.ts` -- Export new components
- `supabase/functions/spiral-chat/index.ts` -- Analysis mode support

### Database Changes
- `spiral_sessions` table: add `custom_trigger text` column (nullable)
