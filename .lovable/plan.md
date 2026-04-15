

# Deeper AI Personalization for Thera Chat

## The Feedback
A real user says: "The ideas like chat and journal are great but the responses felt basic. Today any AI chatbot is giving such responses. I would recommend the output to be more customised, which might need more data from the user."

## What's Already Sent
The `support-chat` edge function already fetches: nickname, goals, support preference, energy level, coping patterns, mood trends, recent check-in reflections, and active tracks.

## What's Missing
The system has rich user data it's **not** sending to the AI:

1. **Thought challenges** — automatic thoughts, situations, emotions, balanced thoughts
2. **Clinical assessments** — PHQ-9/GAD-7/WHO-5 scores and severity levels
3. **Spiral sessions** — trigger tags, thought dumps, what helped
4. **Tool usage history** — which therapeutic tools they've used and how often
5. **Previous chat conversations** — recurring themes across sessions

## Plan

### 1. Add 5 new data queries to the edge function
Fetch in parallel (alongside existing queries):
- Last 5 `thought_challenges` (situation, emotion, automatic_thought, balanced_thought)
- Latest `clinical_assessments` per type (PHQ-9, GAD-7, WHO-5 scores + severity)
- Last 3 `spiral_sessions` (trigger_tags, thought_dump, what helped)
- Last 10 `user_tool_entries` grouped by tool_type (usage counts)
- Summary from last 3 `chat_conversations` (to detect recurring themes)

### 2. Build richer context sections
Inject into the system prompt:

- **"Their Inner Patterns"** — recurring automatic thoughts and emotions from thought challenges
- **"Clinical Picture"** — latest assessment severity levels (e.g., "moderate anxiety, mild depression")
- **"What Triggers Them"** — spiral trigger tags and themes
- **"Tools They've Tried"** — which exercises they use most, so Thera can reference them
- **"Recurring Themes"** — patterns from past conversations

### 3. Strengthen the prompt instruction
Add a section telling the AI to actively reference this data:
- "If they mention anxiety, connect it to their GAD-7 trend"
- "Reference tools they've already used successfully"
- "Acknowledge their spiral triggers when relevant"
- "Notice if their current concern echoes past thought challenges"

## Technical details

**File modified:** `supabase/functions/support-chat/index.ts`

All 5 new queries run in the existing `Promise.all` block (lines 315-348). Context is appended to the existing `userContext` string. No new tables, no client-side changes.

### Example context output
```
## Their Inner Patterns
- They often struggle with thoughts like: "I'm not good enough" (work situations)
- Common emotions: anxious, overwhelmed
- They've successfully reframed thoughts before — reference this as a strength

## Clinical Picture  
- GAD-7: moderate anxiety (score 12, 3 days ago)
- PHQ-9: mild depression (score 7, 1 week ago)
- Don't cite scores — just be aware of severity

## What Triggers Spirals
- Common triggers: work deadlines, social situations
- What helped: breathing exercises, grounding
- Reference these when they seem to be spiraling

## Tools They Use
- Most used: breathing (8x), grounding (5x), thought challenge (3x)
- Suggest tools they haven't tried yet when appropriate
```

