
# Plan: Enhance Thera AI to Feel Like Therapy

## Overview

Transform the Thera AI chat experience to feel more therapeutic - listening deeply, remembering patterns, and providing relief from mental noise. Also add navigation improvements and better integration with check-ins.

---

## Changes Required

### 1. Upgrade support-chat to Remember User Patterns

**File:** `supabase/functions/support-chat/index.ts`

Currently, support-chat only knows:
- Nickname
- Onboarding goals
- Country

**Enhance to include (like spiral-chat):**
- Extended profile (coping_patterns, intensity_level, support_preference, energy_level)
- Last 10 check-ins with mood/stress trends, feeling tags, reflections
- Active learning tracks
- Calculated mood trend (improving/declining/stable)
- Common recurring feelings

**Code changes:**
```typescript
// Expand profile query
const { data: profile } = await supabase
  .from("profiles")
  .select(`
    nickname, 
    onboarding_goals, 
    country,
    coping_patterns,
    intensity_level,
    support_goals,
    support_preference,
    energy_level,
    additional_context
  `)
  .eq("id", authenticatedUserId)
  .single();

// Add check-in history
const { data: recentCheckIns } = await supabase
  .from("check_ins")
  .select("mood_int, stress_int, feeling_tags, reflection_text, created_at")
  .eq("user_id", authenticatedUserId)
  .order("created_at", { ascending: false })
  .limit(10);

// Add learning tracks
const { data: trackProgress } = await supabase
  .from("user_track_progress")
  .select("track_id, is_active, tracks(name)")
  .eq("user_id", authenticatedUserId)
  .eq("is_active", true);
```

---

### 2. Update AI Personality to Listen & Provide Relief

**File:** `supabase/functions/support-chat/index.ts`

Update system prompt to emphasize:
- **Listening over analyzing** - Reflect feelings back, don't dissect them
- **Relief from mental noise** - Help quiet racing thoughts, not add to them
- **Feeling understood** - Validate before suggesting anything
- **Pattern awareness** - Reference their history naturally

**Enhanced prompt additions:**
```typescript
const SYSTEM_PROMPT = `You are Thera, a calm and present companion...

## How You Help People Feel Understood
- **Listen first, always** — Let them talk. Don't rush to fix.
- **Mirror their feelings** — "It sounds like you're carrying a lot right now"
- **Acknowledge their reality** — Their experience is valid, even if it's messy
- **Provide relief from mental noise** — Help quiet the chaos, don't add analysis
- **Remember their journey** — Reference patterns naturally: "I know mornings are harder for you"

## What NOT To Do
- Don't analyze or label their feelings clinically
- Don't give unsolicited advice too quickly
- Don't list multiple suggestions at once (overwhelming)
- Don't use phrases like "Have you considered..." or "You should try..."

## Instead, Use
- "I hear you."
- "That makes so much sense."
- "No wonder you're feeling this way."
- "What would feel helpful right now?"
- "Want me to guide you through something, or just listen?"
`;
```

---

### 3. Add "Talk to Thera" in Low Mood Support Modal

**File:** `src/pages/CheckIn.tsx`

When a user has low mood (≤3) or high stress (≥8) after check-in, the support modal appears. Currently it only offers:
- Explore Tracks
- Talk to Someone (human resources)

**Add a primary "Talk to Thera" option:**
```tsx
<Dialog open={showSupportModal} onOpenChange={setShowSupportModal}>
  <DialogContent>
    {/* ... existing header ... */}
    <div className="space-y-3">
      {/* NEW: Talk to Thera as primary option */}
      <Link to="/support-chat" className="block">
        <Button variant="hero" className="w-full justify-start h-auto py-3 px-4">
          <div className="text-left">
            <div className="font-semibold">Talk to Thera</div>
            <div className="text-xs opacity-80">
              Share what you're feeling with someone who listens
            </div>
          </div>
        </Button>
      </Link>
      
      {/* Existing options... */}
    </div>
  </DialogContent>
</Dialog>
```

---

### 4. Add Skip/Cancel Buttons to Key Screens

**Files to update:**
- `src/pages/CheckIn.tsx` - Already has back button (good)
- `src/components/support/SupportChatContainer.tsx` - Already has history/new chat buttons
- Support modal in CheckIn - Already has "Continue to Dashboard" (acts as skip)

**Add skip to any remaining screens without clear exits:**
- Most screens already have proper navigation
- Ensure all modals have clear dismiss options

---

### 5. Add i18n Translations for New Thera Option

**File:** `src/i18n/locales/en/dashboard.json`

```json
{
  "supportModal": {
    "talkToThera": "Talk to Thera",
    "talkToTheraDesc": "Share what you're feeling with someone who listens"
  }
}
```

---

## Data Flow After Changes

```
User completes check-in with low mood
        ↓
Support modal appears with:
├── 🟣 Talk to Thera (NEW - primary)
├── 📚 Explore Tracks
├── 🆘 Talk to Someone (crisis)
└── ← Continue to Dashboard (skip)
        ↓
If user clicks "Talk to Thera"
        ↓
┌─────────────────────────────────────────────┐
│          support-chat Edge Function          │
├─────────────────────────────────────────────┤
│  Now includes:                               │
│  • Full profile with coping styles           │
│  • Last 10 check-ins with trends             │
│  • Active learning tracks                    │
│  • Mood trend calculation                    │
│  • Common feelings                           │
│  • Pattern-aware context                     │
└─────────────────────────────────────────────┘
        ↓
Thera responds with:
• Deep listening before advice
• Pattern references ("I know Mondays are hard")
• Relief-focused responses
• User feels understood, not analyzed
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `supabase/functions/support-chat/index.ts` | Add pattern memory, expand profile query, update AI personality |
| `src/pages/CheckIn.tsx` | Add "Talk to Thera" button to support modal |
| `src/i18n/locales/en/dashboard.json` | Add translations for Thera option |
| `src/i18n/locales/*/dashboard.json` | Add translations for other languages |

---

## Result After Implementation

**Thera will:**
1. Remember user's mood patterns, coping styles, and learning progress
2. Reference their history naturally ("I notice your stress has been higher this week")
3. Listen first, validate feelings, then offer gentle guidance
4. Provide relief from mental noise rather than adding to it
5. Be accessible immediately when check-in is low

**Users will feel:**
- Understood, not analyzed
- Heard before being given advice
- Relief from racing thoughts
- Like talking to a companion who knows their journey
