
# Redesigned "I'm Spiraling" Flow: Trauma-Informed Regulation

## Overview

Transform the current spiral interruption modal from a multi-technique random selection into a deliberate, pacing-first containment flow designed for users with impaired decision-making and racing thoughts.

### Design Philosophy
- **Remove choice** during high-distress moments
- **Slow the pace** to restore time perception
- **Reduce visual noise** to prevent overstimulation
- **Deliver matched support** based on a single tap selection

---

## New 5-Screen Flow Architecture

```text
Screen 1                Screen 2              Screen 3              Screen 4              Screen 5
CONTAINMENT             DECELERATION          ORIENTATION           MATCHED SUPPORT       STABILIZATION
   |                       |                     |                      |                    |
"I've got you"          Slow fade +          "What does the         Based on choice:     "This moment
   |                    soft visual           spiral feel             One regulation       will pass"
[Continue]               pause                 like?"                 action                  |
                           |                     |                      |               [AI Chat / Done]
                    [Continue after         [Single tap]           [Auto-advance
                       10-15 sec]             options                or Continue]
```

---

## Screen-by-Screen Implementation

### Screen 1: Immediate Containment

**Purpose:** Interrupt the spiral, create safety.

**Visual Design:**
- Soft neutral background matching "Calm Now" palette
- No icons (or subtle anchor shape only)
- Large centered calming text
- Single "Continue" button

**Text Options (random selection):**
- "I've got you."
- "Let's slow this down together."
- "You're safe here."

**Interaction:**
- One button only: "Continue"
- Haptic: Gentle `interrupt()` pulse on mount

---

### Screen 2: Deceleration (Stop the Acceleration)

**Purpose:** Slow the nervous system before any analysis.

**Visual Design:**
- Gentle slow-fading circle animation (4-5s cycle)
- Very minimal visual movement
- Optional small text: "You don't need to fix anything right now."

**Interaction:**
- No forced breathing exercises
- No countdown displayed to user
- "Continue" button fades in softly after 10-15 seconds
- Cannot proceed earlier - prevents panic-driven tapping

**Technical:**
- Simple CSS/Framer Motion opacity animation
- Delayed button appearance with soft fade-in

---

### Screen 3: Orientation (Not Analysis)

**Purpose:** Naming reduces emotional intensity. Single choice prevents overload.

**Single Question:**
> "What does the spiral feel like right now?"

**Options (tap one - no multi-select):**
1. "My thoughts won't stop"
2. "I feel emotionally overwhelmed"  
3. "I feel panicky in my body"
4. "I feel numb or detached"
5. "I'm not sure - everything feels wrong"

**Visual Design:**
- Clean vertical stack of large tap targets
- Selected state with subtle highlight
- Auto-advance after selection (with brief transition)

---

### Screen 4: Immediate Matched Support

**Purpose:** Deliver ONE targeted regulation action based on selection.

Based on user's Screen 3 choice:

| Selection | Regulation Approach |
|-----------|-------------------|
| "Thoughts won't stop" | Quiet grounding text, present-moment redirection, no reasoning/logic |
| "Panicky in body" | Body-based regulation (exhale focus, grounding pressure) |
| "Emotionally overwhelmed" | Containment language, validation, not problem-solving |
| "Numb or detached" | Gentle sensory anchoring, soft reconnection prompts |
| "Not sure" | General compassionate containment with breathing cue |

**Content per path:**
- One screen
- One regulation action
- Minimal text (2-4 lines max)
- Optional: Soft TTS reading of the text
- "Continue" button appears after ~10 seconds

---

### Screen 5: Stabilization Confirmation + AI Offer

**Purpose:** Anchor recovery, offer continued support.

**Main Text:**
> "This moment will pass."

**Subtext:**
> "You don't need to solve everything right now."

**AI Integration:**
Offer the option to talk with AI if they want continued support:

**Actions:**
- "I'd like to talk" → Opens AI chat modal (inline or full support chat)
- "I'm okay for now" → Closes modal

**Visual:**
- Heart or subtle check icon
- Warm, calm color tones
- Clear exit path

---

## Component Architecture Changes

### New Components to Create

| Component | Purpose |
|-----------|---------|
| `ContainmentScreen.tsx` | Screen 1 - Initial safety message |
| `DecelerationScreen.tsx` | Screen 2 - Slow fade with delayed continue |
| `OrientationScreen.tsx` | Screen 3 - Single-choice feeling selector |
| `MatchedSupportScreen.tsx` | Screen 4 - Targeted regulation content |
| `StabilizationScreen.tsx` | Screen 5 - Confirmation + AI offer |
| `InlineSpiralChat.tsx` | Embedded AI chat for continued support |

### Modified Components

| Component | Changes |
|-----------|---------|
| `SpiralInterruptionModal.tsx` | Complete rewrite of phase flow |

### Components to Remove/Deprecate

| Component | Reason |
|-----------|--------|
| `InterruptionBreathing.tsx` | Removed from spiral flow (keep for EmergencyCalm) |
| `InterruptionGrounding.tsx` | Removed from spiral flow (keep for EmergencyCalm) |
| `InterruptionAudio.tsx` | Removed from spiral flow (keep for EmergencyCalm) |
| `CognitiveRelease.tsx` | Replaced by orientation approach |
| `AIProcessingPhase.tsx` | AI now optional at end |
| `AISupportPhase.tsx` | Replaced by inline chat option |
| `RegulationReinforcement.tsx` | Replaced by stabilization screen |

---

## Technical Implementation Details

### New Type Definitions

```typescript
type SpiralPhase = 
  | 'containment'
  | 'deceleration'
  | 'orientation'
  | 'matched-support'
  | 'stabilization'
  | 'ai-chat';

type SpiralFeeling = 
  | 'racing-thoughts'
  | 'emotionally-overwhelmed'
  | 'panicky-body'
  | 'numb-detached'
  | 'everything-wrong';

interface MatchedContent {
  title: string;
  regulation: string;
  cue?: string;
  duration: number; // seconds before continue appears
}
```

### Matched Support Content Map

```typescript
const MATCHED_SUPPORT: Record<SpiralFeeling, MatchedContent> = {
  'racing-thoughts': {
    title: "Let's slow your thoughts down.",
    regulation: "Right now, just notice where you are. Feel your hands. The air around you. Your thoughts are moving fast, but you don't have to follow them.",
    duration: 12,
  },
  'emotionally-overwhelmed': {
    title: "It's okay to feel this much.",
    regulation: "You don't have to understand it all right now. You just have to let it be here. Breathe. This wave will crest and pass.",
    duration: 12,
  },
  'panicky-body': {
    title: "Your body is speaking loudly.",
    regulation: "Press your feet into the ground. Push down. Feel the pressure. Now, one long exhale. Let your body know you're safe.",
    cue: "Exhale slowly now...",
    duration: 14,
  },
  'numb-detached': {
    title: "You're still here.",
    regulation: "Touch something near you. Notice the texture. The temperature. You're coming back. Slowly. There's no rush.",
    duration: 12,
  },
  'everything-wrong': {
    title: "That's okay.",
    regulation: "When everything feels wrong, start here: one breath in, one breath out. That's enough for this moment.",
    cue: "Breathe with me...",
    duration: 12,
  },
};
```

### Edge Function Updates

Create a new simplified edge function for inline spiral chat:

| Function | Purpose |
|----------|---------|
| `spiral-chat/index.ts` | Lightweight AI chat for post-regulation support |

The chat should:
- Use crisis-aware prompting
- Keep responses very short (2-3 sentences)
- Focus on listening and validation
- Avoid advice-giving

---

## Visual & Animation Specifications

### Color Palette
Use existing "Calm Now" therapeutic sage palette:
- Background: `bg-background` (cream in light, forest in dark)
- Text: `text-foreground` 
- Accents: `bg-primary/10` for subtle highlights

### Deceleration Animation

```typescript
// Slow, gentle opacity pulse
<motion.div
  className="w-32 h-32 rounded-full bg-primary/5"
  animate={{
    opacity: [0.3, 0.6, 0.3],
    scale: [1, 1.05, 1],
  }}
  transition={{
    duration: 5,
    repeat: Infinity,
    ease: 'easeInOut',
  }}
/>
```

### Button Fade-In

```typescript
// Delayed button appearance
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ delay: 12, duration: 1.5 }}
>
  <Button>Continue</Button>
</motion.div>
```

---

## Files to Create

| File | Description |
|------|-------------|
| `src/components/emergency/spiral/ContainmentScreen.tsx` | Screen 1 |
| `src/components/emergency/spiral/DecelerationScreen.tsx` | Screen 2 |
| `src/components/emergency/spiral/OrientationScreen.tsx` | Screen 3 |
| `src/components/emergency/spiral/MatchedSupportScreen.tsx` | Screen 4 |
| `src/components/emergency/spiral/StabilizationScreen.tsx` | Screen 5 |
| `src/components/emergency/spiral/InlineSpiralChat.tsx` | AI chat component |
| `src/components/emergency/spiral/types.ts` | Type definitions |
| `src/components/emergency/spiral/content.ts` | Matched support content |
| `src/components/emergency/spiral/index.ts` | Barrel exports |
| `supabase/functions/spiral-chat/index.ts` | Edge function for chat |

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/emergency/SpiralInterruptionModal.tsx` | Complete rewrite to use new flow |
| `src/components/emergency/index.ts` | Update exports |

---

## Accessibility Considerations

- All screens have clear focus management
- Buttons meet 56px minimum touch target
- Screen reader announcements for phase transitions
- Keyboard navigation support (though primarily touch-focused)
- No auto-playing audio without user initiation
- Reduced motion preference respected

---

## Summary

This redesign transforms the spiral intervention from a cognitive-load-heavy random technique selection into a deliberately paced, single-path containment flow that:

1. **Interrupts** with safety language
2. **Decelerates** with forced pause
3. **Orients** with one simple question
4. **Delivers** matched regulation (not choices)
5. **Stabilizes** and offers optional AI support

The AI remains available but moves from mid-flow to end-of-flow, positioned as continued support rather than required processing.
