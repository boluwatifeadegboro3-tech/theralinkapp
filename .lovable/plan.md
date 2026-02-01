
# Plan: Complete Spiral & Subscription Overhaul with UX Improvements

## Overview

This plan addresses all requested changes:
1. **Reduce spiral pause** from 12 seconds to 5 seconds
2. **Restructure subscription tiers** with new free/premium split
3. **Add back buttons** in every section
4. **Add logout button** visibility
5. **Subscription menu** instead of direct Stripe redirect
6. **Fix Stripe loading** issues
7. **Make screens scrollable**
8. **Restructure "I'm Spiraling"** as a proper emergency state machine

---

## 1. Reduce Spiral Pause Time

**File: `src/components/emergency/spiral/DecelerationScreen.tsx`**

Change line 9:
```typescript
const DELAY_SECONDS = 5;  // Was 12
```

---

## 2. Restructure Subscription Tiers & Pricing

**File: `src/lib/subscription.ts`**

| Free Tier | Premium Tier (£7.99/£9.99) |
|-----------|---------------------------|
| 1 AI check-in/day (no memory) | Unlimited AI with memory |
| Limited Spiral (2/day) | Full Spiral Interruption |
| Limited Calm-Now (2/day) | Unlimited Calm-Now |
| Basic grounding | Personalized regulation |
| Read-only content | Context-aware responses |
| Breath pacing | Night-time mode |

**Pricing Update:**
- Monthly: £7.99 (early bird) / £9.99 (standard)
- Annual: £63.99 (4 months free)

---

## 3. Database Table for Usage Tracking

**New Table: `daily_feature_usage`**

```sql
CREATE TABLE daily_feature_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  feature TEXT NOT NULL,
  usage_count INTEGER DEFAULT 0,
  date DATE DEFAULT CURRENT_DATE,
  UNIQUE(user_id, feature, date)
);

-- RLS Policy
ALTER TABLE daily_feature_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own feature usage"
ON daily_feature_usage FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
```

---

## 4. New Hook: `useFeatureUsage.ts`

Tracks daily limits for spiral and calm-now features:
- `checkCanUse()` - returns true/false
- `incrementUsage()` - records usage
- `remaining` - shows count left

---

## 5. Back Button in Every Section

**Files to update:**
- Add consistent back navigation using `useNavigate()` from react-router
- Create a reusable `BackButton` component
- Add to: Profile, Settings, Tracks detail, Check-in, Get Help sub-pages

**New Component: `src/components/ui/BackButton.tsx`**
```typescript
// Simple back navigation component with consistent styling
```

---

## 6. Logout Button Improvements

**File: `src/components/dashboard/DashboardHeader.tsx`**

Make logout button always visible (remove `hidden md:flex`):
```typescript
<Button 
  variant="ghost" 
  size="icon" 
  onClick={onSignOut} 
  aria-label="Sign out"
>
  <LogOut className="h-5 w-5" />
</Button>
```

---

## 7. Subscription Menu (Not Direct Stripe)

**New Component: `src/components/subscription/SubscriptionMenu.tsx`**

Instead of redirecting to Stripe immediately, show a menu with:
- Current subscription status
- Usage statistics (AI chats, spiral uses remaining)
- Upgrade options with pricing
- Manage subscription button (for existing subscribers)

**Implementation:**
- Create a dedicated `/subscription` page
- Add menu item in navigation
- Show subscription status, usage limits, upgrade prompts

---

## 8. Fix Stripe Loading Issues

**Improvements to checkout flow:**

1. **Add timeout handling** in `create-checkout` edge function
2. **Better error states** in `SubscriptionCard.tsx`
3. **Retry logic** with exponential backoff
4. **Loading spinner with timeout message**

**File: `src/hooks/useSubscription.ts`**
- Add timeout detection (60s)
- Show user-friendly error if Stripe doesn't load
- Add fallback contact support option

---

## 9. Make All Screens Scrollable

**Update layout containers** across all pages:

```typescript
// Standard scrollable container pattern
<div className="min-h-screen overflow-y-auto pb-28">
  {/* Content */}
</div>
```

**Files to update:**
- All page components in `src/pages/`
- Modal content areas
- Settings panels

---

## 10. Restructure "I'm Spiraling" - Emergency State Machine

### Current Flow vs New Flow

| Current | New (State Machine) |
|---------|---------------------|
| Containment → Deceleration → Orientation → Support → Stabilization | Autopilot → Loop Interruption → Co-Regulation → Containment |

### STATE 1: AUTOPILOT MODE (0-90 seconds)

**Purpose:** Interrupt the nervous system loop

**UI Changes:**
- Dark/neutral background fade
- No scrolling
- One instruction at a time
- Large single-tap interactions only

**Flow:**
1. "You're safe. I've got you." (with haptic)
2. Breathing module with visual pulse (4s in / 6s out)
3. Simple grounding cue: "Press your feet into the floor"

### STATE 2: LOOP INTERRUPTION (90s-3min)

**Purpose:** Stop mental replay without overload

**UI:**
- One question per screen
- Binary/constrained answers only

**Questions:**
- "What's strongest right now?" → Fear / Sadness / Numbness
- "Where is this coming from?" → Past / Present / Future

**System mirrors back:** "Okay. Fear + future thoughts. That combination is brutal."

### STATE 3: CO-REGULATION (3-7min)

**Purpose:** Replace isolation with presence

**Tone rules:**
- Calm, certain, non-judgmental
- No reassurance clichés
- No problem-solving

**Examples:**
- "You don't need to solve anything tonight."
- "This feels unbearable right now. That doesn't mean it always will."

### STATE 4: CONTAINMENT (Optional)

**Purpose:** One anchor, not homework

**Options (choose ONE):**
- "Stay here with me for 2 more minutes"
- "Write one sentence and stop"
- "Save this feeling and rest"

### Data Logging (Silent)

Store:
- Time of spiral
- Duration
- Emotional category
- Trigger type
- Key words used

### Hard Rules

- No long text during spirals
- No "why do you feel this way?"
- No motivational language
- No therapy jargon
- No multiple options at once

---

## Files Summary

### Files to Create

| File | Purpose |
|------|---------|
| `src/hooks/useFeatureUsage.ts` | Track spiral/calm-now daily usage |
| `src/components/ui/BackButton.tsx` | Reusable back navigation |
| `src/pages/Subscription.tsx` | Subscription management page |
| `src/components/emergency/spiral/AutopilotScreen.tsx` | New autopilot state |
| `src/components/emergency/spiral/LoopInterruptionScreen.tsx` | New loop interruption state |
| `src/components/emergency/spiral/CoRegulationScreen.tsx` | New co-regulation state |

### Files to Modify

| File | Changes |
|------|---------|
| `DecelerationScreen.tsx` | Change 12s → 5s |
| `src/lib/subscription.ts` | New tiers, pricing, limits |
| `SpiralInterruptionModal.tsx` | New state machine flow |
| `CalmNowModal.tsx` | Add usage limit checks |
| `SubscriptionCard.tsx` | New features, pricing display |
| `DashboardHeader.tsx` | Always-visible logout |
| `useSubscription.ts` | Fix loading, add timeout |
| All page files | Add scrollable containers |

### Database Changes

| Change | Purpose |
|--------|---------|
| New `daily_feature_usage` table | Track spiral/calm-now usage |

---

## User Experience Summary

### Free User Journey
1. Uses Spiral Interruption → Works (1st use)
2. Uses it again → Works (2nd use)
3. Tries 3rd time → "You've reached today's limit. Upgrade for unlimited support."

### Premium User Journey
- Unlimited everything
- AI remembers patterns
- Full state-machine spiral experience
- Context-aware, personalized responses

### "I'm Spiraling" New Feel
- Immediate takeover (<300ms)
- Dark, calm interface
- One instruction at a time
- No thinking required
- App leads, user follows
- Ends with gentle anchoring
