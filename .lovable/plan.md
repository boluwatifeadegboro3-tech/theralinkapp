

# Fix Spiral Chat: Proper Conversations, Auth Fix, and Post-Action Support

## Problems

1. **AI chat is broken/repetitive**: The edge function crashes on `getClaims()` (not a valid method in supabase-js v2), so every message returns the same fallback: "I'm still here with you. Take a breath, and share when you're ready." -- this is why every reply looks identical.

2. **System prompt is too passive**: Even when AI works, the prompt says "keep to 2-3 sentences" and "don't offer advice unless asked." For a spiral chat, Thera should actively engage, analyze what the user says, and respond to their tone/content.

3. **Nothing helpful after the "next 10 minutes" question**: After the user picks an action, it jumps straight to the motivational exit with no acknowledgment of their choice.

---

## Fixes

### 1. Fix authentication in edge function
**File: `supabase/functions/spiral-chat/index.ts`**

Replace the broken `getClaims()` call with `getUser()` which is the correct supabase-js v2 method:

```typescript
// BEFORE (broken):
const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);
const authenticatedUserId = claimsData.claims.sub;

// AFTER (working):
const { data: { user }, error: userError } = await supabaseAuth.auth.getUser();
const authenticatedUserId = user.id;
```

### 2. Rewrite the chat system prompt to be conversational
**File: `supabase/functions/spiral-chat/index.ts`**

Replace the overly restrictive prompt with one that:
- Actively engages with what the user says (not just "I'm here")
- Matches the user's tone and energy (tired = gentle, angry = validating)
- Offers concrete observations and gentle suggestions naturally
- Asks meaningful follow-up questions that show understanding
- References their triggers and thought dump context throughout
- Keeps responses concise (3-5 sentences) but substantive

### 3. Add a supportive transition after time-horizon action selection
**File: `src/components/emergency/spiral-v2/TimeHorizonPhase.tsx`**

After the user picks an action (e.g., "Drink water", "Step outside"), show a brief supportive acknowledgment of their choice before moving to exit. For example:
- User picks "Step outside" -> "Fresh air is a great reset. Even 2 minutes can shift your perspective."
- User picks "Drink water" -> "Hydrating is a small act of caring for yourself."

Add a 3-second display of the acknowledgment, then auto-advance to exit.

### 4. Improve fallback messages in the frontend
**File: `src/components/emergency/spiral-v2/AIAnalysisPhase.tsx`**

Instead of one static fallback ("I'm still here with you. Take your time."), use varied contextual fallbacks that reference what the user said, so even failures feel responsive:
- "That sounds really heavy. When you're ready, I'd like to hear more about that."
- "I hear you. What part of that feels the hardest right now?"
- "Thank you for sharing that. What would feel most helpful right now -- just being heard, or some ideas?"

---

## Technical Details

### Files Modified
- `supabase/functions/spiral-chat/index.ts` -- Fix auth (getClaims -> getUser), rewrite chat system prompt to be actively conversational and tone-aware
- `src/components/emergency/spiral-v2/AIAnalysisPhase.tsx` -- Varied contextual fallback messages instead of one repeated string
- `src/components/emergency/spiral-v2/TimeHorizonPhase.tsx` -- Add supportive acknowledgment after action selection with brief delay before exit

### No database changes needed
### No new files needed

