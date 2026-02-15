
# Expand "What's Happening Right Now?" + Add Custom Option with Write & Share

## 1. Add More Situation Options + Custom "Something Else" Input

**File: `src/components/emergency/spiral-v2/types.ts`**

Add 5 new situation types to `SituationType`:
- `loneliness` -- "Loneliness / Isolation" (emoji: 😔)
- `grief` -- "Grief / Loss" (emoji: 🕊️)
- `health` -- "Health anxiety" (emoji: 🏥)
- `financial` -- "Financial stress" (emoji: 💰)
- `custom` -- "Something else..." (emoji: ✏️)

Add corresponding protocol entries to `SITUATION_PROTOCOLS` for each new type with tailored 5-stage flows:

| Situation | Protocol Name | Focus |
|---|---|---|
| Loneliness | Connection Protocol | Self-soothing, reaching out, reframing isolation |
| Grief | Grief Holding | Allowing the feeling, naming loss, gentle action |
| Health Anxiety | Body Trust | Grounding in present facts, separating symptoms from catastrophe |
| Financial Stress | Control Audit | What's in your control, smallest next step, perspective shift |
| Custom | General Support | Generic grounding, emotional labeling, flexible reframe |

Update `SITUATIONS` array to include all new entries, placing "Something else..." last and "Suicidal thoughts" second-to-last.

## 2. Make Situational Phase Support Custom Input

**File: `src/components/emergency/spiral-v2/SituationalPhase.tsx`**

When user taps "Something else...":
- Show a text input field with placeholder "Describe what's happening..."
- A "Continue" button submits the custom text
- The custom situation is passed as `custom` type, and the text is stored in the session data

Update the `onSelect` callback signature to also accept an optional custom description string:
```
onSelect: (situation: SituationType, customDescription?: string) => void
```

## 3. Update Session Data to Store Custom Situation Description

**File: `src/components/emergency/spiral-v2/types.ts`**

Add `customSituation: string | null` to `SpiralSessionData`.

**File: `src/components/emergency/spiral-v2/SpiralSessionModal.tsx`**

- Update `handleSituationSelect` to accept the optional custom description and store it in `sessionRef.current.customSituation`
- Pass `customSituation` to the AI analysis phase so Thera can reference what the user described

## 4. Ensure Dump Phase (Write & Share) Remains in Flow

The Dump phase with "Lock it away" / "Share with Thera" buttons already exists and is already wired into the flow after tag-exit. No changes needed to the dump phase itself -- it already supports writing, locking, sharing with Thera, and skipping.

The flow order remains:
Interrupt -> Situational (now with more options + custom) -> Protocol -> Regulate -> Tag Triggers -> **Dump (write & share)** -> AI Analysis (if shared) -> Time Horizon -> Follow-up -> Exit

## Summary of File Changes

| File | Change |
|---|---|
| `src/components/emergency/spiral-v2/types.ts` | Add 5 new situation types, protocols, and `customSituation` field |
| `src/components/emergency/spiral-v2/SituationalPhase.tsx` | Add custom input mode when "Something else..." is tapped |
| `src/components/emergency/spiral-v2/SpiralSessionModal.tsx` | Handle custom situation description, pass to AI phase |
