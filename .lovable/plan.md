

# Enhanced Spiral Interruption Mode with AI Support

## Updated User Flow

The AI will now process the user's cognitive release input and provide personalized support before the final reinforcement phase.

```text
Step 1: TRIGGER
┌─────────────────────────────────────┐
│    [I'm Spiraling] - One button     │
│    No menus. No choices.            │
└─────────────────────────────────────┘
                  ↓
Step 2: FORCED INTERRUPTION (30-90 sec)
┌─────────────────────────────────────┐
│  Random technique auto-starts:      │
│  • Guided breath + haptic feedback  │
│  • Grounding instruction            │
│  • Pattern-break audio message      │
│                                     │
│  [No skip. No customize.]           │
└─────────────────────────────────────┘
                  ↓
Step 3: COGNITIVE RELEASE
┌─────────────────────────────────────┐
│  "What is your mind stuck on?"      │
│  [One sentence max - 100 chars]     │
│                                     │
│  [Skip] [Share with AI]             │
└─────────────────────────────────────┘
                  ↓
Step 4: AI PROCESSING (NEW)
┌─────────────────────────────────────┐
│  "Finding personalized support..."  │
│  [Loading animation]                │
└─────────────────────────────────────┘
                  ↓
Step 5: AI PERSONALIZED SUPPORT (NEW)
┌─────────────────────────────────────┐
│  ❤️ AI Insight                      │
│  "I hear you. When work feels..."   │
│                                     │
│  Personalized Steps:                │
│  1. [Tailored instruction]          │
│  2. [Tailored instruction]          │
│  3. [Tailored instruction]          │
│                                     │
│  [Continue to Reinforcement]        │
└─────────────────────────────────────┘
                  ↓
Step 6: REGULATION REINFORCEMENT
┌─────────────────────────────────────┐
│  Normalization message              │
│  "This is a stress response,        │
│   not a failure."                   │
│                                     │
│  💬 AI Encouragement                │
│  "You've done the hard part..."     │
│                                     │
│  [I'm Feeling Better]               │
│  [Start Guided Exercise]            │
└─────────────────────────────────────┘
```

---

## Technical Implementation

### 1. Updated State Machine

**File:** `src/components/emergency/SpiralInterruptionModal.tsx`

```typescript
type Phase = 
  | 'interruption'      // Step 2: Forced technique (30-90 sec)
  | 'release'           // Step 3: Cognitive offload input
  | 'ai-processing'     // Step 4: AI loading state (NEW)
  | 'ai-support'        // Step 5: AI personalized response (NEW)
  | 'reinforcement';    // Step 6: Final normalization

interface SpiralInterruptionState {
  phase: Phase;
  selectedTechnique: InterruptionTechnique;
  releaseText: string;
  aiResponse: AIResponse | null;
  skippedRelease: boolean;
}
```

### 2. New Edge Function: `spiral-support`

**File:** `supabase/functions/spiral-support/index.ts`

A specialized AI prompt optimized for post-spiral support:

```typescript
const systemPrompt = `You are a crisis-trained companion helping someone who just completed a spiral interruption exercise. They have already done breathing/grounding work.

CONTEXT: The user was spiraling and has just completed a forced regulation technique. Their nervous system is settling. They shared what was on their mind.

Your role:
1. Validate their specific concern with deep empathy (not generic)
2. Provide 2-3 SHORT, specific next steps they can do right now
3. Connect their concern to the regulation work they just did
4. Offer a technique suggestion ONLY if highly relevant

IMPORTANT GUIDELINES:
- Keep responses SHORT - they are still recovering
- No advice or problem-solving - just support
- Acknowledge the courage it took to pause and breathe
- Focus on present moment, not the future

Respond with JSON:
{
  "insight": "1-2 sentences validating their SPECIFIC concern",
  "steps": [
    { "step": 1, "title": "Short title", "instruction": "Brief, doable now" }
  ],
  "technique": "Optional: breathing, grounding, body-scan, box-breathing, bilateral",
  "encouragement": "Warm closing that references their spiral recovery"
}`;
```

### 3. AI Processing Phase Component

**File:** `src/components/emergency/AIProcessingPhase.tsx`

```typescript
// Calm loading state with breathing animation
<motion.div className="flex flex-col items-center py-12">
  <div className="relative w-16 h-16">
    <motion.div 
      className="absolute inset-0 bg-primary/20 rounded-full"
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ duration: 4, repeat: Infinity }}
    />
    <Brain className="absolute inset-0 m-auto h-8 w-8 text-primary" />
  </div>
  <p className="text-sm text-muted-foreground mt-4">
    Finding personalized support...
  </p>
</motion.div>
```

### 4. AI Support Phase Component

**File:** `src/components/emergency/AISupportPhase.tsx`

Displays the AI's personalized response:

```typescript
interface AISupportPhaseProps {
  aiResponse: AIResponse;
  onContinue: () => void;
}

// Shows:
// - AI insight with Brain icon
// - 2-3 personalized calming steps
// - Continue button to reinforcement phase
```

### 5. Updated Reinforcement Phase

**File:** `src/components/emergency/RegulationReinforcement.tsx`

Now includes both static normalization AND AI encouragement:

```typescript
interface RegulationReinforcementProps {
  aiEncouragement?: string;  // From AI response
  suggestedTechnique?: string;
  onComplete: () => void;
  onStartExercise: () => void;
}

// Shows:
// 1. Static normalization: "This is a stress response, not a failure."
// 2. AI encouragement (if available): personalized closing message
// 3. Two action buttons
```

### 6. Skip Handling

If user skips cognitive release:
- Skip AI processing phase
- Go directly to reinforcement with generic normalization
- No personalized AI content shown

```typescript
const handleSkipRelease = () => {
  setState(prev => ({
    ...prev,
    phase: 'reinforcement',
    skippedRelease: true,
    aiResponse: null
  }));
};
```

---

## Files to Create

| File | Purpose |
|------|---------|
| `src/components/emergency/SpiralInterruptionModal.tsx` | Main modal with 6-phase flow |
| `src/components/emergency/InterruptionBreathing.tsx` | Animated breathing with haptics |
| `src/components/emergency/InterruptionGrounding.tsx` | Sensory grounding sequence |
| `src/components/emergency/InterruptionAudio.tsx` | Pattern-break TTS component |
| `src/components/emergency/CognitiveRelease.tsx` | One-sentence input |
| `src/components/emergency/AIProcessingPhase.tsx` | Loading state with breathing animation |
| `src/components/emergency/AISupportPhase.tsx` | AI personalized response display |
| `src/components/emergency/RegulationReinforcement.tsx` | Final screen with AI + static content |
| `src/utils/haptics.ts` | Haptic feedback utility |
| `supabase/functions/spiral-support/index.ts` | Specialized AI edge function |

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/emergency/EmergencyRegulationButton.tsx` | Change to "I'm Spiraling", add new modal |
| `src/components/emergency/index.ts` | Export new components |
| `supabase/config.toml` | Add spiral-support function |

---

## Flow Diagram

```text
┌──────────────┐
│   TRIGGER    │  User taps "I'm Spiraling"
└──────┬───────┘
       ↓
┌──────────────┐
│ INTERRUPTION │  30-90 sec forced technique
│  (no skip)   │  Random: breathing/grounding/audio
└──────┬───────┘
       ↓
┌──────────────┐
│   RELEASE    │  "What's on your mind?"
│              │  [Skip] or [Share]
└──────┬───────┘
       │
   ┌───┴───┐
   ↓       ↓
[Skip]  [Share]
   │       │
   │       ↓
   │  ┌──────────────┐
   │  │ AI PROCESSING│  Call spiral-support edge fn
   │  └──────┬───────┘
   │         ↓
   │  ┌──────────────┐
   │  │  AI SUPPORT  │  Show personalized insight + steps
   │  └──────┬───────┘
   │         │
   └────┬────┘
        ↓
┌──────────────┐
│REINFORCEMENT │  Normalization + AI encouragement
│              │  [Feeling Better] [Start Exercise]
└──────────────┘
```

---

## AI Prompt Comparison

| Current `recommend-regulation` | New `spiral-support` |
|-------------------------------|---------------------|
| For general distress | For post-spiral recovery |
| 3-5 detailed steps | 2-3 short steps |
| Full problem-solving mode | Validation-only mode |
| Generic context | Knows user just did breathing/grounding |
| No reference to prior work | Acknowledges their courage |

---

## Key Design Decisions

### Why Add AI Between Release and Reinforcement?

1. **Personalization**: Generic normalization feels hollow after sharing something specific
2. **Validation**: AI can acknowledge their exact concern, not just "stress response"
3. **Continuity**: Creates a bridge between "dumping thoughts" and "feeling better"
4. **Guidance**: AI can suggest if they need more grounding vs breathing

### Why Keep Reinforcement Separate?

1. **Consistency**: Every user sees the normalization message
2. **Closure**: Clear endpoint to the spiral interruption flow
3. **Action**: Clear next steps (feel better or continue to exercise)

### Fallback Handling

If AI call fails:
- Log error silently
- Skip to reinforcement phase with generic content
- Never block the user's recovery flow

---

## Mobile Considerations

- Full-screen modal throughout
- Breathing animation uses CSS transforms (GPU accelerated)
- Haptics via `navigator.vibrate` (graceful degradation)
- AI loading shows calming animation, not spinner
- Large touch targets (min 56px) for all buttons

---

## Summary

This enhanced flow adds **AI personalization** at the critical moment between cognitive offload and final reinforcement, while preserving the zero-decision trigger and forced interruption that makes spiral mode effective. The AI:

1. Validates the user's specific concern
2. Provides 2-3 short, actionable next steps
3. Connects their concern to the regulation work they just completed
4. Offers a warm, personalized closing message

Users who skip the cognitive release still get the full interruption and reinforcement experience, just without the personalized AI layer.

