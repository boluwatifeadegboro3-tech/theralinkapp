
# Plan: Personalized Quotes, Streamlined Onboarding & Humanized AI

## Overview

This plan addresses five related requests to make TheraLink more personal and engaging:
1. **Personalized Quotes** - Display contextual quotes based on user's challenges
2. **Quote Notifications** - Send daily motivational quotes as in-app and push notifications
3. **Reduced Pre-signup Questions** - Streamline from 7 to 4 questions
4. **AI Name Change** - Rename "TheraLink" to "Thera"
5. **More Human AI** - Rewrite the AI personality to feel more supportive

---

## 1. Personalized Quotes System

**What it does:** Shows motivational quotes on the dashboard that match what you're working on (anxiety, mood, burnout, etc.)

**How it works:**
- Quotes are organized by category matching your goals
- A new dashboard component selects a relevant quote based on your profile
- Quotes rotate daily so you see fresh inspiration

**Quote Categories:**
- Anxiety/Overthinking
- Low Mood/Depression
- Burnout/Exhaustion
- Relationships
- Self-worth
- General wellness

---

## 2. Quote Notifications (NEW)

**What it does:** Sends you a personalized motivational quote each day as a notification

**Two notification types:**

| Type | How it works |
|------|--------------|
| In-App | Appears in the notification bell with a special quote icon |
| Push | Sent to your device if push notifications are enabled |

**User control:**
- New toggle in Profile Settings: "Daily Quote Notifications"
- Choose to enable/disable independently from other notifications

**Timing:** Quotes are delivered in the morning (configurable) to start your day positively

---

## 3. Reduced Pre-signup Questionnaire

**Current:** 7 questions before signing up

**Proposed:** 4 questions - keeping what matters most for personalization

| Question | Purpose |
|----------|---------|
| What brought you here today? | Powers quote selection & recommendations |
| What are you hoping for help with? | Defines your focus areas |
| How do you prefer support? | Adjusts AI communication style |
| Anything else to share? (optional) | Free-text for context |

**Result:** 43% faster signup while keeping personalization quality

---

## 4. AI Name Change

**Current:** "TheraLink" in the chat

**New:** "Thera" - shorter, friendlier, more personal

**Where it changes:**
- Chat header
- Input placeholder ("Message Thera...")
- Welcome messages

---

## 5. More Human AI Personality

**Current tone:** Professional, structured, somewhat clinical

**New tone:** Warm, conversational, like a supportive friend

**Example change:**
- Before: "I acknowledge your feelings and want to validate your experience."
- After: "Hey, I hear you. That sounds really tough."

**New personality traits:**
- Uses casual, warm language
- Shares brief relatable observations
- Gently encouraging without being preachy
- Shorter, more digestible responses by default

---

## Technical Implementation

### New Components & Files

| File | Purpose |
|------|---------|
| `src/data/quotes.ts` | Quote database with 50+ quotes organized by category |
| `src/components/dashboard/DailyQuote.tsx` | Quote display component for dashboard |
| `supabase/functions/send-daily-quote/index.ts` | Scheduled function to send quote notifications |

### Database Changes

**Add to profiles table:**
- `daily_quote_enabled` (boolean, default: true)
- `last_quote_notification` (timestamp)

**Add new message_type:**
- `daily_quote` type in message_notifications table

### Files to Modify

| File | Changes |
|------|---------|
| `src/components/onboarding/PreSignupQuestionnaire.tsx` | Reduce to 4 questions |
| `src/components/support/SupportChatContainer.tsx` | Change name to "Thera" |
| `src/i18n/locales/*/support.json` | Update translations |
| `supabase/functions/support-chat/index.ts` | Rewrite AI personality |
| `src/pages/Dashboard.tsx` | Add DailyQuote component |
| `src/components/notifications/MessageNotificationBell.tsx` | Handle quote notification type |
| `src/components/profile/NotificationSettings.tsx` | Add quote toggle |

---

## User Experience Flow

```text
1. Landing Page → Start Journey
2. Questionnaire (4 quick questions) → Sign Up
3. Dashboard shows personalized quote
4. Daily notification with motivational quote (if enabled)
5. AI Support chat with "Thera" - warmer interactions
```

---

## Sample Quotes

**Anxiety:**
> "Anxiety is the dizziness of freedom." - Soren Kierkegaard

**Low Mood:**
> "Even the darkest night will end and the sun will rise." - Victor Hugo

**Burnout:**
> "Rest is not idleness... it is sometimes necessary to keep going." - John Lubbock

**Relationships:**
> "The greatest thing you'll ever learn is just to love and be loved in return." - Eden Ahbez

---

## Summary

| Change | Benefit |
|--------|---------|
| Personalized quotes | Daily motivation tailored to your journey |
| Quote notifications | Gentle daily reminders you're on the right path |
| 4 questions vs 7 | Faster, friendlier onboarding |
| "Thera" name | More approachable AI identity |
| Human AI personality | Better engagement and trust |
