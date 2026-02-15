
# Fix Premium Trial Bug + Transform "I'm Spiraling" Into Intelligent Crisis Intervention

## Part 1: Fix Premium Features Unlocking (Trial Bug)

### Root Cause
In `src/hooks/useSubscription.ts`, the `isPremium` calculation on line 282 includes `status.bonusDaysRemaining > 0`. Since `bonusDaysRemaining` includes free trial days, every user within their 7-day trial gets full premium access. The tier assignment on line 170 also sets `tier: 'premium'` for users with trial days, further bypassing all gates.

### Fix (2 targeted changes in `src/hooks/useSubscription.ts`)

1. **Line 165**: Change `hasActiveBonus` to only count non-trial bonus days:
```
const hasActiveBonus = otherBonusDays > 0;
```

2. **Line 282**: Change `isPremium` to exclude trial-only bonus days:
```
isPremium: isAdmin || isModerator || isOrgMember || status.subscribed 
  || status.tier === 'premium' || status.tier === 'premium_annual'
```

This means free trial users will stay on the `free` tier with usage limits (3 chats/day, 1 spiral/day) and locked features (Guided Tracks, Peer Circles). Only paid subscribers, admins, moderators, and org members get premium access.

---

## Part 2: Transform "I'm Spiraling" Into Situational Crisis System

### Current Flow
Interrupt (countdown) -> Regulate (breathing) -> Tag Triggers -> Dump Thoughts -> Action Selection -> Exit

### New Flow
Interrupt (countdown) -> **Situational Assessment** -> **Situation-Specific Protocol** -> Regulate (breathing) -> Tag Triggers -> Dump Thoughts -> **Crisis Safeguards Check** -> Action Selection / AI Chat -> **Follow-Up Scheduling** -> Exit

### 2A. Situational Assessment Phase (New Component)

**New file: `src/components/emergency/spiral-v2/SituationalPhase.tsx`**

After the interrupt countdown, ask: **"What's happening right now?"** with these options:

| Situation | Protocol Branch |
|---|---|
| Panic attack | Physiological: 5-4-3-2-1 grounding, cold water prompt |
| Relationship anxiety | Cognitive: name the story, reality-check the narrative |
| Work stress | Boundary: identify what's in your control vs not |
| Suicidal thoughts | **Immediate crisis escalation** (see 2D) |
| Overthinking | Cognitive: thought defusion exercise, time-boxing |
| Shame | Self-compassion: externalize the voice, reframe |
| Anger | Somatic: discharge energy, count-down, reframe trigger |

Each option maps to a tailored micro-protocol that replaces the generic breathing-only regulation.

### 2B. Situation-Specific Protocols (New Component)

**New file: `src/components/emergency/spiral-v2/SituationProtocol.tsx`**

A 5-stage guided flow customized per situation:

1. **Stage 1 -- Slow Body**: Situation-specific somatic regulation (e.g., cold water for panic, muscle tension release for anger)
2. **Stage 2 -- Name Emotion**: Guided emotional labeling with situation context
3. **Stage 3 -- Cognitive Reframe**: Tailored reframing based on the situation type
4. **Stage 4 -- Immediate Action**: One concrete step matched to the situation
5. **Stage 5 -- Follow-Up**: Schedule a 2-hour check-in notification

### 2C. Memory and Personalization

**Update: `supabase/functions/spiral-chat/index.ts`**

Add spiral history fetching to the edge function so Thera can reference past patterns:
- Fetch last 5 spiral sessions (trigger tags, actions taken, frequency)
- Build pattern context: "You tend to spiral after [most common trigger]. Last time, [action] helped."
- Include this in the system prompt when the user shares with Thera

**Update: `src/components/emergency/spiral-v2/SpiralSessionModal.tsx`**
- Store the new `situation_type` field in `spiral_sessions`
- Pass spiral history context to AI phases

**Database migration**: Add `situation_type` column to `spiral_sessions` table.

### 2D. Crisis Safeguards

**New file: `src/components/emergency/spiral-v2/CrisisEscalation.tsx`**

If the user selects "Suicidal thoughts" OR if their thought dump contains crisis keywords:

1. **Immediate escalation screen** with warm, non-clinical messaging
2. **UK-specific crisis hotlines** displayed prominently:
   - Samaritans: 116 123 (free, 24/7)
   - Crisis Text Line: Text SHOUT to 85258
   - Emergency: 999
3. **Emergency contact option**: Quick link to call/text a trusted person
4. **Link to existing /get-help page** for comprehensive resources
5. **No blocking**: User can still continue the spiral flow after seeing resources -- we don't trap them

**Crisis keyword detection**: Reuse the existing `CRISIS_KEYWORDS` array from `src/pages/CheckIn.tsx` and apply it during the Dump phase.

### 2E. Follow-Up Check-In

**New file: `src/components/emergency/spiral-v2/FollowUpScheduler.tsx`**

At the exit screen, offer to schedule a 2-hour check-in:
- Uses the existing push notification system (`push_subscriptions` table)
- Notification asks: "How are you feeling now?" with a link back to a quick mood check
- Optional -- user can skip

---

## Files to Create

| File | Purpose |
|---|---|
| `src/components/emergency/spiral-v2/SituationalPhase.tsx` | "What's happening right now?" selection screen |
| `src/components/emergency/spiral-v2/SituationProtocol.tsx` | 5-stage situation-specific guided protocol |
| `src/components/emergency/spiral-v2/CrisisEscalation.tsx` | Crisis safeguard screen with UK hotlines |
| `src/components/emergency/spiral-v2/FollowUpScheduler.tsx` | 2-hour follow-up check-in scheduling |

## Files to Modify

| File | Change |
|---|---|
| `src/hooks/useSubscription.ts` | Fix trial bug: exclude trial days from `isPremium` and tier |
| `src/components/emergency/spiral-v2/types.ts` | Add new phases, situation types, protocol configs |
| `src/components/emergency/spiral-v2/SpiralSessionModal.tsx` | Wire new phases into the flow, store situation_type |
| `src/components/emergency/spiral-v2/DumpPhase.tsx` | Add crisis keyword detection |
| `src/components/emergency/spiral-v2/ExitScreen.tsx` | Add follow-up check-in option |
| `supabase/functions/spiral-chat/index.ts` | Fetch spiral history for memory/personalization |

## Database Migration

Add `situation_type` column to `spiral_sessions`:
```sql
ALTER TABLE spiral_sessions ADD COLUMN situation_type text;
```
