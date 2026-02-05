
# Plan: Faster & Smarter AI Chat

This plan combines speed optimizations with intelligent conversation adaptation.

---

## Part 1: Speed Optimizations

### 1.1 Switch to Faster Model

**File**: `supabase/functions/support-chat/index.ts`

Change from `openai/gpt-5` to `google/gemini-3-flash-preview`:
- ~60-70% faster time to first token
- Still excellent at empathetic conversation
- Lower streaming latency

### 1.2 Parallelize Database Queries

**File**: `supabase/functions/support-chat/index.ts`

Current (sequential ~600ms):
```
await profile query
await check-ins query
await track progress query
```

Optimized (parallel ~200ms):
```
Promise.all([profile, check-ins, track progress])
```

### 1.3 Non-Blocking Frontend Operations

**File**: `src/hooks/useSupportChat.ts`

Current flow delays streaming:
```
User sends → await createConversation → await saveMessage → start stream
```

Optimized flow:
```
User sends → start stream immediately → save in background
```

---

## Part 2: Smarter AI Behavior

### 2.1 Conversation Mode Detection

Add intelligence to detect what the user wants:

| Signal | Detected Mode | AI Behavior |
|--------|---------------|-------------|
| Long messages, emotional words | Venting | Listen more, suggest less |
| Questions like "what should I do?" | Seeking advice | Offer gentle guidance |
| Short responses, "idk", "yeah" | Stuck/withdrawn | Gently draw them out |
| "I feel", "I'm struggling" | Processing | Mirror feelings, validate |

### 2.2 Proactive Adaptive Questions

Add system prompt instructions to naturally ask:
- "Would it help to talk through this, or would you like some suggestions?"
- "Do you want me to just listen, or would some ideas be helpful?"
- "What would feel most supportive right now?"

### 2.3 Response Style Adaptation

Track within conversation:
- If user sends short messages → AI keeps responses shorter
- If user sends detailed messages → AI can be more thorough
- If user asks direct questions → AI gives direct answers
- If user shares emotions → AI focuses on validation

### 2.4 Smart Follow-Up Behavior

When user seems stuck (short replies, "idk", silence indicators):
- AI gently prompts: "No pressure at all. We can sit here quietly, or I can ask you something that might help. Whatever feels right."
- AI offers multiple paths: "Would you rather explore what's bothering you, or try something to help you feel calmer right now?"

---

## Implementation Details

### Edge Function Changes

```typescript
// 1. Faster model
model: "google/gemini-3-flash-preview"

// 2. Parallel queries
const [profileResult, checkInsResult, trackResult] = await Promise.all([
  supabase.from("profiles").select("..."),
  supabase.from("check_ins").select("..."),
  supabase.from("module_completions").select("...")
]);

// 3. Enhanced system prompt with adaptive instructions
```

### New System Prompt Additions

```text
## Adaptive Conversation Intelligence

**Read the room** — Pay attention to how they're communicating:
- Long, emotional messages → They need to be heard. Listen deeply. Don't rush to solutions.
- Short responses or "idk" → They might be stuck. Gently offer a question or two paths forward.
- Direct questions → Give clear, gentle guidance without over-explaining.
- Silence or one-word replies → Check in softly: "I'm still here. No pressure to talk."

**Ask what they need** — Early in conversation, naturally check:
- "What would feel most helpful right now — talking it through, or getting some ideas?"
- "Would you like me to just listen, or would some gentle suggestions help?"

**Mirror their energy** — Match their communication style:
- If they're brief, keep your responses shorter
- If they're sharing deeply, give them space and thoughtful responses
- If they ask questions, answer clearly without deflecting

**When they seem stuck**, gently offer options:
- "No pressure at all. We can sit with this, or I can ask something that might help. What feels right?"
- "Sometimes it helps to talk, sometimes it helps to do something grounding. What sounds better?"
```

### Frontend Hook Changes

```typescript
// Non-blocking message flow
const sendMessage = async (input: string) => {
  setMessages(prev => [...prev, userMsg]);
  setIsLoading(true);

  // Start streaming immediately - don't wait for saves
  const streamPromise = streamChatWithRetry(chatMessages, currentConversationId);
  
  // Handle conversation creation in background
  if (!currentConversationId) {
    createConversation(input.trim()).then(convId => {
      setCurrentConversationId(convId);
      if (convId) saveMessage(convId, 'user', input.trim());
    });
  } else {
    // Fire and forget - save in background
    saveMessage(currentConversationId, 'user', input.trim());
  }

  const resp = await streamPromise;
  // ... streaming logic
};
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `supabase/functions/support-chat/index.ts` | Faster model, parallel queries, smarter prompt |
| `src/hooks/useSupportChat.ts` | Non-blocking operations |

---

## Expected Outcomes

### Speed
| Metric | Before | After |
|--------|--------|-------|
| Time to first token | ~3-5s | ~1-2s |
| DB context fetch | ~600ms | ~200ms |
| User-perceived latency | ~4-6s | ~1.5-2.5s |

### Smarter Behavior
- AI naturally asks what kind of support user wants
- Adapts response style to match user's communication
- Gently draws out withdrawn users
- Doesn't overwhelm with suggestions when user just wants to vent
- Offers clear choices when user seems stuck

---

## Technical Notes

- Gemini 3 Flash maintains quality for empathetic conversations
- Non-blocking saves won't affect data integrity (async completion)
- Conversation mode detection happens through prompt engineering
- No additional database schema changes needed
