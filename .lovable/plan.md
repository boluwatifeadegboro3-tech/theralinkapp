
# Full i18n Implementation Plan - Phase 2: Component Updates

## Overview
The translation namespace files (48 JSON files across 12 namespaces and 4 languages) were created in the previous phase. Now we need to update all pages and components to use these translation keys, replacing all hardcoded English strings.

## Scope Summary
| Category | Files to Update | Priority |
|----------|----------------|----------|
| Core Navigation | 2 files | HIGH (Done) |
| Main Pages | 12 files | HIGH |
| Check-in Components | 5 files | HIGH |
| Portal Pages | 4 files | MEDIUM |
| Subscription Components | 6 files | MEDIUM |
| Skills Components | 4 files | MEDIUM |
| Settings Components | 10+ files | MEDIUM |

---

## Phase 1: Main Pages (Core User Journey)

### 1.1 CheckIn.tsx
Replace all hardcoded strings with translations from `dashboard` and new `checkin` namespace:
- Time-based greetings ("Good morning", "Good evening")
- Daily prompts (rotate by day of week)
- "You've already checked in today"
- "Check-in Complete!"
- "Explore Guided Tracks", "Talk to Someone - Get Help"
- Loading states, button labels
- Crisis modal text

### 1.2 Tracks.tsx
Use `tracks` namespace:
- Loading state text
- Premium gate content ("Guided Tracks are a Premium Feature")
- All feature bullet points
- Button labels

### 1.3 Circles.tsx  
Use `circles` namespace:
- Premium gate content
- Toast messages ("Joined circle", "Left circle", "You're on the waitlist")
- All action button labels
- Day names, topic labels (already have translation keys)

### 1.4 SkillLibrary.tsx
Use `skills` namespace:
- Page title, description
- Category names (all, breathing, grounding, cognitive, behavioral, emotional, social)
- Search placeholder
- "No skills found", "Clear search"
- Loading state

### 1.5 GetHelp.tsx
Use `help` namespace:
- "Get Help Now" title
- Emergency notice text
- Grounding tips (all 3)
- Emergency service labels
- "Resources in {{country}}", "Global Resources"
- Section headers

### 1.6 Profile.tsx
Use `settings` namespace:
- Page title ("Settings")
- Section headers ("Subscription", "More Features", "Console Access")
- Button labels ("Find a Therapist", "Enterprise Portal", etc.)
- Console access descriptions

### 1.7 SupportChat.tsx
Use `support` namespace:
- Navigation labels ("Back", "Crisis")

---

## Phase 2: Portal Pages

### 2.1 Therapist.tsx
Use `therapist` namespace:
- All tab labels ("Clients", "Assignments", "Session Prep", etc.)
- Stats grid labels
- Toast messages
- Dialog titles and content

### 2.2 Admin.tsx
Use `admin` namespace:
- Page title ("Admin Console")
- All tab labels ("Analytics", "Funnel", "Users", "Verification", etc.)
- Stats grid labels
- Toast messages

### 2.3 Moderator.tsx
Use `moderator` namespace:
- Page title ("Moderator Console")
- Tab labels ("Risk Flags", "Circles", "Strikes", "Logs")
- Stats grid labels
- Toast messages

### 2.4 Enterprise.tsx
Use `enterprise` namespace:
- Organization header
- Tab labels ("Dashboard", "Members", "Departments", etc.)
- License status text
- Toast messages

---

## Phase 3: Check-in Components

### 3.1 EmojiMoodSelector.tsx
- "How is your mood?" label

### 3.2 StressLevelSelector.tsx
- "Stress Level" label
- Scale labels ("Low", "High")

### 3.3 FeelingTags.tsx
- Section header
- All feeling tag labels

### 3.4 PostCheckinSuggestion.tsx
- Suggestion titles and descriptions

---

## Phase 4: Subscription Components

### 4.1 PremiumGate.tsx
Use `subscription` namespace for all premium gate UI

### 4.2 SubscriptionCard.tsx
- Plan names, status labels

### 4.3 UpgradeModal.tsx
- Modal title, descriptions, feature lists

### 4.4 TrialBanner.tsx / TrialExpiredModal.tsx
- Trial-related messaging

---

## Phase 5: Skills Components

### 5.1 SkillCard.tsx
- Practice count, confidence labels

### 5.2 SkillPracticeModal.tsx
- Timer labels, completion messages

### 5.3 SkillStreakBadge.tsx
- Streak text

---

## Technical Implementation Pattern

For each component, the pattern is:

```typescript
// 1. Import useTranslation
import { useTranslation } from 'react-i18next';

// 2. Inside component, get t function with namespace
const { t } = useTranslation('namespace');
// Or for multiple namespaces:
const { t } = useTranslation(['namespace1', 'namespace2']);

// 3. Replace hardcoded strings
// Before:
<h1>Loading...</h1>
// After:
<h1>{t('common:actions.loading')}</h1>

// 4. For interpolation:
// Before:
<p>You have {count} messages</p>
// After:
<p>{t('messages.count', { count })}</p>
```

---

## Files to be Modified

| File | Namespace(s) Used |
|------|-------------------|
| src/pages/CheckIn.tsx | dashboard, common |
| src/pages/Tracks.tsx | tracks, common |
| src/pages/Circles.tsx | circles, common |
| src/pages/SkillLibrary.tsx | skills, common |
| src/pages/GetHelp.tsx | help, common |
| src/pages/Profile.tsx | settings, common |
| src/pages/SupportChat.tsx | support, common |
| src/pages/Therapist.tsx | therapist, common |
| src/pages/Admin.tsx | admin, common |
| src/pages/Moderator.tsx | moderator, common |
| src/pages/Enterprise.tsx | enterprise, common |
| src/components/checkin/EmojiMoodSelector.tsx | dashboard |
| src/components/checkin/StressLevelSelector.tsx | dashboard |
| src/components/checkin/FeelingTags.tsx | dashboard |
| src/components/checkin/PostCheckinSuggestion.tsx | dashboard |
| src/components/skills/SkillCard.tsx | skills |
| src/components/skills/SkillPracticeModal.tsx | skills |
| src/components/skills/SkillStreakBadge.tsx | skills |
| src/components/subscription/PremiumGate.tsx | subscription |
| src/components/subscription/SubscriptionCard.tsx | subscription |
| src/components/subscription/UpgradeModal.tsx | subscription |
| src/components/subscription/TrialBanner.tsx | subscription |
| src/components/subscription/TrialExpiredModal.tsx | subscription |

---

## Translation Keys to Add

Some translation keys may need to be added to the namespace files for comprehensive coverage:

### dashboard.json additions:
```json
{
  "checkin": {
    "moodQuestion": "How is your mood?",
    "stressLevel": "Stress Level",
    "lowStress": "Low",
    "highStress": "High",
    "feelings": "How are you feeling?",
    "reflection": "Reflection",
    "dailyPrompts": {
      "sunday": "What's one thing you'd like to let go of before the new week?",
      "monday": "What's one small thing you'd like to accomplish this week?",
      // ... etc
    }
  }
}
```

### help.json additions:
```json
{
  "getHelpNow": "Get Help Now",
  "emergencyNotice": "If you feel unsafe...",
  "groundingTechniques": "Grounding Techniques",
  "tips": ["Breathe slowly...", "Name 5 things...", "Move to a safer place..."]
}
```

---

## Execution Order

1. **Batch 1 (Core Pages)**: CheckIn, Tracks, Circles, SkillLibrary, GetHelp
2. **Batch 2 (User Management)**: Profile, SupportChat
3. **Batch 3 (Check-in Components)**: All 4 checkin components
4. **Batch 4 (Skills Components)**: All 4 skills components
5. **Batch 5 (Portals)**: Therapist, Admin, Moderator, Enterprise
6. **Batch 6 (Subscription)**: All subscription components

---

## Quality Assurance

After implementation:
- Test language switching on each page
- Verify Arabic RTL layout works correctly
- Check fallback to English for missing keys
- Verify interpolation variables work ({{count}}, {{name}}, etc.)
- Test all dynamic content (day names, topic labels, etc.)

---

## Estimated Changes

| Batch | Files | Estimated Lines Changed |
|-------|-------|------------------------|
| 1 | 5 | ~300 |
| 2 | 2 | ~100 |
| 3 | 4 | ~150 |
| 4 | 4 | ~100 |
| 5 | 4 | ~400 |
| 6 | 5 | ~200 |
| **Total** | **24** | **~1,250** |
