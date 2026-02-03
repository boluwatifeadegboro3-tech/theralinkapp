
# Plan: Make Spiral Chat Highly Intelligent

## Overview

Enhance the "I'm Spiraling" support chat to be deeply personalized and contextually aware, transforming it from a basic chatbot into an intelligent companion that truly understands the user's wellness journey.

---

## Current State

The spiral-chat currently knows:
- User's nickname
- Onboarding goals
- Country
- Last 5 check-ins (mood/stress only)

---

## Enhanced Intelligence - What Thera Will Know

### 1. Full Wellbeing Profile
- Coping patterns (how they typically cope)
- Intensity level of struggles
- Support goals and preferences
- Energy level patterns
- Additional context they've shared

### 2. Deeper Check-in Analysis
- Last 7-10 days of mood/stress patterns
- Mood trend (improving/declining/stable)
- Recent reflections they've written
- Common feeling tags

### 3. Learning Progress
- Active learning tracks (e.g., "Managing Anxiety")
- What skills they're currently practicing

---

## Technical Changes

### File: `supabase/functions/spiral-chat/index.ts`

**1. Expand Profile Query**

```typescript
// Current
.select("nickname, onboarding_goals, country")

// Enhanced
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
```

**2. Enhance Check-in Context**

```typescript
// Add reflection_text and expand limit
const { data: recentCheckIns } = await supabase
  .from("check_ins")
  .select("mood_int, stress_int, feeling_tags, reflection_text, created_at")
  .eq("user_id", authenticatedUserId)
  .order("created_at", { ascending: false })
  .limit(10);
```

**3. Fetch Active Learning Tracks**

```typescript
// Fetch active tracks with names
const { data: trackProgress } = await supabase
  .from("user_track_progress")
  .select("track_id, is_active, tracks(name)")
  .eq("user_id", authenticatedUserId)
  .eq("is_active", true);
```

**4. Build Intelligent Context**

Calculate mood trend and build rich context string:
```typescript
// Calculate mood trend
const moodTrend = calculateTrend(recentCheckIns);

// Build context
userContext += `
Their coping style: ${profile.coping_patterns?.join(', ')}
Support preference: ${profile.support_preference}
What they're working on: ${activeTrackNames.join(', ')}
Recent mood trend: ${moodTrend} (avg ${avgMood}/10)
Recent feelings: ${commonTags.join(', ')}
`;

if (recentReflections.length > 0) {
  userContext += `Recent thoughts: "${recentReflections[0]}"`;
}
```

**5. Upgrade AI Model**

```typescript
// Change from gpt-5-mini to gpt-5 for better reasoning
model: 'openai/gpt-5',
max_tokens: 300, // Slightly more for richer responses
```

**6. Enhanced System Prompt**

```typescript
const systemPrompt = `You are a calm, emotionally intelligent presence for ${nickname}...

## What You Know About Them
${userContext}

## How to Use This Context
- Reference their recent mood patterns naturally when relevant
- If they've been stressed lately, acknowledge it gently
- Connect suggestions to skills from their learning tracks
- Honor their preferred support style (${profile.support_preference})
- Don't repeat their reflections back—build on them
- You've been with them before—make them feel remembered
...`;
```

---

## Example Intelligent Interaction

**Before (Basic)**
> User: "I can't stop thinking about everything"
> Thera: "That sounds overwhelming. Take a breath with me."

**After (Intelligent)**
> User: "I can't stop thinking about everything"
> Thera: "Hey, I know your stress has been higher than usual this week. Your mind's working overtime. Remember the thought-catching exercise from your anxiety track? Sometimes just naming the loudest thought can quiet the rest. What's the thought that keeps coming back?"

---

## Data Flow

```
User enters spiral chat
        ↓
┌─────────────────────────────────────────────┐
│          spiral-chat Edge Function           │
├─────────────────────────────────────────────┤
│  1. Authenticate user (JWT)                  │
│  2. Fetch extended profile                   │
│     • coping_patterns                        │
│     • intensity_level, energy_level          │
│     • support_goals, support_preference      │
│     • additional_context                     │
│  3. Fetch last 10 check-ins                  │
│     • mood/stress scores                     │
│     • feeling tags                           │
│     • reflection_text                        │
│  4. Fetch active learning tracks             │
│  5. Calculate mood trend                     │
│  6. Build intelligent context                │
│  7. Call GPT-5 (upgraded from mini)          │
└─────────────────────────────────────────────┘
        ↓
Thera responds with personalized,
context-aware crisis support
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `supabase/functions/spiral-chat/index.ts` | Expand profile query, enhance check-in fetching, add learning track context, upgrade model, improve system prompt |

---

## Result After Implementation

Thera will:
1. Know the user's coping patterns and preferred support style
2. Reference recent mood trends naturally
3. Connect suggestions to skills they're learning
4. Build on reflections they've already written
5. Provide genuinely personalized crisis support
6. Feel like a companion who truly knows their journey
