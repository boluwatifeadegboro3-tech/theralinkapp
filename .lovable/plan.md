
# Plan: Low Mood Thera Chat, Enterprise Custom Seats, Spiral AI Memory & Full i18n

## Overview

This plan addresses all requested improvements:
1. **Add "Talk to Thera" option** when check-in mood is low
2. **Enterprise custom seat flexibility** - allow any seat count or contact option
3. **Spiral chat with AI memory** - persistent conversations with user context
4. **Ensure 5-second max wait** in spiral (already implemented)
5. **App remembers user info** - extend AI context to spiral chat
6. **Full i18n translation** - add missing language translations

---

## 1. Add "Talk to Thera" Option for Low Check-in Mood

### Current State
`PostCheckinSuggestion.tsx` shows suggestions for breathing, body scan, grounding based on mood/stress but doesn't offer AI chat.

### Changes

**File: `src/components/checkin/PostCheckinSuggestion.tsx`**

Add new suggestion when mood is very low (≤3):

```typescript
// Add to getSuggestions function when mood <= 3
if (mood <= 3) {
  suggestions.push({
    icon: MessageCircle,  // New import from lucide-react
    titleKey: 'suggestions.talkToThera.title',
    descriptionKey: 'suggestions.talkToThera.description',
    actionKey: 'suggestions.talkToThera.action',
    link: '/support-chat',  // Route to AI chat
    color: 'text-purple-500',
  });
}
```

**File: `src/i18n/locales/en/dashboard.json`**

Add translations:
```json
{
  "suggestions": {
    "talkToThera": {
      "title": "Talk to Thera",
      "description": "Sometimes it helps to share what you're feeling with someone who listens without judgment.",
      "action": "Start a conversation"
    }
  }
}
```

---

## 2. Enterprise Custom Seat Flexibility

### Current State
- Custom seats limited to 300-1000 range
- No option to contact for larger/custom requirements

### Option A: Remove Upper Limit (Make Fully Customizable)

**File: `src/pages/EnterpriseSetup.tsx`**

```typescript
// Change from:
const MAX_CUSTOM_SEATS = 1000;

// To:
const MAX_CUSTOM_SEATS = 10000; // Or remove entirely
```

### Option B: Add "Contact TheraLink" Option (Recommended)

**File: `src/pages/EnterpriseSetup.tsx`**

Add a contact option when custom seats needed:

```typescript
const SEAT_OPTIONS = [
  { value: 10, label: '10 seats', price: 99 },
  { value: 25, label: '25 seats', price: 199 },
  { value: 50, label: '50 seats', price: 349 },
  { value: 100, label: '100 seats', price: 599 },
  { value: 250, label: '250 seats', price: 1299 },
  { value: 'custom', label: 'Custom (300-1000)', price: null },
  { value: 'contact', label: 'Need more? Contact us', price: null },  // NEW
];
```

Add contact form/link when 'contact' selected:

```tsx
{seatCount === 'contact' && (
  <Card className="border-primary/20 bg-primary/5">
    <CardContent className="p-6 space-y-4">
      <p className="text-foreground">
        Need more than 1000 seats or have custom requirements?
      </p>
      <a 
        href="mailto:enterprise@theralink.app?subject=Custom Enterprise Inquiry"
        className="block"
      >
        <Button variant="hero" className="w-full">
          <Mail className="h-4 w-4 mr-2" />
          Contact TheraLink Team
        </Button>
      </a>
      <p className="text-sm text-muted-foreground">
        Or call us at +44 xxx xxx xxxx
      </p>
    </CardContent>
  </Card>
)}
```

**Also update `src/components/enterprise/OrgBillingTab.tsx`:**

Add upgrade path for existing organizations:

```tsx
{license.seat_count >= 250 && (
  <Card className="border-primary/20">
    <CardContent className="p-6">
      <p className="font-medium mb-2">Need more than {license.seat_count} seats?</p>
      <p className="text-sm text-muted-foreground mb-4">
        Contact our enterprise team for custom pricing.
      </p>
      <a href="mailto:enterprise@theralink.app">
        <Button variant="outline">
          <Mail className="h-4 w-4 mr-2" />
          Contact Us
        </Button>
      </a>
    </CardContent>
  </Card>
)}
```

---

## 3. Spiral Chat with AI Memory & User Context

### Current State
- `InlineSpiralChat` uses `spiral-chat` edge function
- Only keeps last 6 messages in memory
- No persistence to database
- No user context (nickname, goals, patterns)

### Changes

**File: `supabase/functions/spiral-chat/index.ts`**

Update to include user context and better conversation handling:

```typescript
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

// Add user context fetching (similar to support-chat)
let userContext = "";
if (userId) {
  try {
    const supabase = createClient(supabaseUrl, supabaseKey);
    
    const { data: profile } = await supabase
      .from("profiles")
      .select("nickname, onboarding_goals, country")
      .eq("id", userId)
      .single();

    if (profile?.nickname) {
      userContext += `\n\nYou're talking to ${profile.nickname}. Use their name occasionally.`;
    }
    
    if (profile?.onboarding_goals?.length > 0) {
      userContext += `\n\nThey're working on: ${profile.onboarding_goals.join(', ')}.`;
    }

    // Fetch recent check-in patterns
    const { data: recentCheckIns } = await supabase
      .from("check_ins")
      .select("mood_int, stress_int, feeling_tags")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(5);

    if (recentCheckIns?.length > 0) {
      const avgMood = recentCheckIns.reduce((sum, c) => sum + c.mood_int, 0) / recentCheckIns.length;
      const avgStress = recentCheckIns.reduce((sum, c) => sum + c.stress_int, 0) / recentCheckIns.length;
      userContext += `\n\nRecent patterns: Average mood ${avgMood.toFixed(1)}/10, stress ${avgStress.toFixed(1)}/10.`;
    }
  } catch (e) {
    console.error("Error fetching user context:", e);
  }
}

// Update system prompt to include context
const systemPrompt = `You are a calm, supportive presence...

${userContext}

Guidelines:
...`;
```

**File: `src/components/emergency/spiral/InlineSpiralChat.tsx`**

Update to pass userId and increase history limit:

```typescript
// Pass userId to the edge function
body: JSON.stringify({
  message: userMessage,
  history: messages,
  userId: user?.id,  // NEW - pass user ID for context
}),
```

---

## 4. Spiral Timing Check (Already Implemented)

### Current State
- `DecelerationScreen.tsx`: `DELAY_SECONDS = 5` ✅
- `ContainmentScreen.tsx`: Button appears after 1.5s animation delay ✅

No changes needed - already meets the 5-second max requirement.

---

## 5. App Remembers User Info - Personal Experience

### Current State
- `support-chat` already has user context (nickname, goals)
- `spiral-chat` does NOT have user context

### Changes

Covered in Section 3 above - update `spiral-chat` to use user context.

Additionally, ensure the AI mentions user-specific patterns:

**Enhance system prompt in `spiral-chat`:**

```typescript
const systemPrompt = `You are a calm, supportive presence for ${nickname || 'someone'} who is having a difficult moment.

${userContext}

Remember:
- You've been with them before and know their patterns
- Reference their struggles gently when relevant
- Make them feel remembered and understood
`;
```

---

## 6. Full i18n Translation for All Languages

### Current State
- 15 languages defined in `languages.ts`
- Only 4 languages have translations: en, es, fr, ar
- Missing: pt, de, zh, hi, ja, ko, ru, tr, it, nl, id

### Changes

**Create translation files for all 11 missing languages.**

This is a large task. I'll create the folder structure and copy English as baseline for each:

**Folders to create:**
- `src/i18n/locales/pt/` (Portuguese)
- `src/i18n/locales/de/` (German)
- `src/i18n/locales/zh/` (Chinese)
- `src/i18n/locales/hi/` (Hindi)
- `src/i18n/locales/ja/` (Japanese)
- `src/i18n/locales/ko/` (Korean)
- `src/i18n/locales/ru/` (Russian)
- `src/i18n/locales/tr/` (Turkish)
- `src/i18n/locales/it/` (Italian)
- `src/i18n/locales/nl/` (Dutch)
- `src/i18n/locales/id/` (Indonesian)

**Each folder needs 17 JSON files:**
- common.json, landing.json, auth.json, dashboard.json, settings.json, tracks.json, circles.json, skills.json, help.json, therapist.json, admin.json, moderator.json, enterprise.json, subscription.json, achievements.json, assessments.json, support.json

**File: `src/i18n/index.ts`**

Add imports for all new languages:

```typescript
// Import Portuguese translations
import ptCommon from './locales/pt/common.json';
// ... all 17 namespaces

// Add to resources object
pt: {
  common: ptCommon,
  // ... all namespaces
},
// Repeat for de, zh, hi, ja, ko, ru, tr, it, nl, id
```

### Priority Approach

Given the scope, I recommend:

1. **Phase 1**: Create all language folders with English copies (allows language selection to work)
2. **Phase 2**: Use AI translation for key namespaces (common, dashboard, auth)
3. **Phase 3**: Professional translation review for quality

---

## Files Summary

### Files to Create

| File | Purpose |
|------|---------|
| `src/i18n/locales/pt/*.json` (17 files) | Portuguese translations |
| `src/i18n/locales/de/*.json` (17 files) | German translations |
| `src/i18n/locales/zh/*.json` (17 files) | Chinese translations |
| `src/i18n/locales/hi/*.json` (17 files) | Hindi translations |
| `src/i18n/locales/ja/*.json` (17 files) | Japanese translations |
| `src/i18n/locales/ko/*.json` (17 files) | Korean translations |
| `src/i18n/locales/ru/*.json` (17 files) | Russian translations |
| `src/i18n/locales/tr/*.json` (17 files) | Turkish translations |
| `src/i18n/locales/it/*.json` (17 files) | Italian translations |
| `src/i18n/locales/nl/*.json` (17 files) | Dutch translations |
| `src/i18n/locales/id/*.json` (17 files) | Indonesian translations |

### Files to Modify

| File | Changes |
|------|---------|
| `src/components/checkin/PostCheckinSuggestion.tsx` | Add "Talk to Thera" suggestion for low mood |
| `src/pages/EnterpriseSetup.tsx` | Add "Contact Us" option for custom seats |
| `src/components/enterprise/OrgBillingTab.tsx` | Add contact option for large orgs |
| `supabase/functions/spiral-chat/index.ts` | Add user context and pattern memory |
| `src/components/emergency/spiral/InlineSpiralChat.tsx` | Pass userId to edge function |
| `src/i18n/index.ts` | Import all new language translations |
| `src/i18n/locales/en/dashboard.json` | Add "Talk to Thera" translation keys |
| `src/i18n/locales/es/dashboard.json` | Add Spanish translations |
| `src/i18n/locales/fr/dashboard.json` | Add French translations |
| `src/i18n/locales/ar/dashboard.json` | Add Arabic translations |

---

## Implementation Order

1. **Quick Wins First:**
   - Add "Talk to Thera" option in PostCheckinSuggestion
   - Add "Contact Us" option in EnterpriseSetup

2. **AI Memory Enhancement:**
   - Update spiral-chat edge function with user context
   - Update InlineSpiralChat to pass userId

3. **i18n Expansion:**
   - Create all language folders with English baseline
   - Update i18n/index.ts with all imports

---

## User Experience Impact

### After Implementation

1. **Low mood check-in** → "Talk to Thera" appears as first suggestion
2. **Enterprise setup** → Custom seats can be any number OR contact for special pricing
3. **Spiral chat** → AI remembers user's name, patterns, and previous struggles
4. **Language selection** → All 15 languages work (with English fallback initially)
