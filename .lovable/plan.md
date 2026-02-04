
# Plan: Make THERALINK More Understanding + Add Feature Info

This plan combines two goals:
1. Make the app feel more personally understanding through smarter AI and personalized greetings
2. Add helpful info tooltips to every feature explaining what it does

---

## Part 1: More Understanding Experience

### 1.1 Personalized Opening Messages for Thera

**Current behavior**: Thera always shows "How can I help you today?" regardless of context.

**New behavior**: Dynamic greetings based on user state.

**File**: `src/components/support/SupportChatContainer.tsx`

| User State | Opening Message |
|------------|-----------------|
| Low mood trend (recent check-ins avg < 4) | "Hey [name]. I know things have felt heavy lately. I'm here for you." |
| Haven't chatted in 3+ days | "It's been a little while. How have you been holding up?" |
| Just did low mood check-in | "I saw today's been tough. Want to talk about it?" |
| Evening (after 6pm) + high stress | "Evening, [name]. How are you winding down tonight?" |
| Morning (before 10am) | "Good morning, [name]. How are you starting your day?" |
| Default | "Hey [name]. How can I help you today?" |

**Implementation**:
- Create `usePersonalizedGreeting` hook that fetches recent check-in and user context
- Replace static welcome title with dynamic greeting

### 1.2 Support Style Adaptation

**Current behavior**: Same response style for everyone.

**New behavior**: Thera adapts based on `support_preference` field.

**File**: `supabase/functions/support-chat/index.ts`

Enhance the system prompt to explicitly vary approach:

| Preference | Thera's Style |
|------------|---------------|
| `quick` | "Be direct and concise. Lead with actionable suggestions. Skip lengthy exploration." |
| `gentle` | "Take your time. Ask questions. Help them process. Don't rush to solutions." |
| `practical` | "Focus on techniques and exercises. Offer specific tools they can try." |
| `mix` (default) | Current balanced approach |

### 1.3 Time-of-Day Pattern Awareness

**Database change**: Add pattern fields to profiles table.

```sql
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS hard_days text[];
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS hard_time_of_day text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS best_days text[];
```

**Background analysis**: Create a scheduled function or run analysis on check-in submission to detect:
- Which days of week tend to have lower mood
- What time of day stress is typically highest

**Usage in Thera**: "I know Mondays can be rough for you" or "Evenings are usually when things get heavy."

---

## Part 2: Feature Info Tooltips

### 2.1 Create Reusable FeatureInfo Component

**New file**: `src/components/ui/feature-info.tsx`

A small info icon with tooltip that explains what each feature does:

```text
[?] ← Hover/tap to see explanation
```

Design:
- Small `HelpCircle` icon (muted color)
- On hover: shows tooltip with explanation
- On mobile: tappable to reveal info
- Consistent placement: next to feature titles

### 2.2 Add Info to All Dashboard Features

Each feature gets a brief, friendly explanation:

| Feature | Info Text |
|---------|-----------|
| **Daily Check-In** | "Take 30 seconds to log how you're feeling. This helps track patterns over time and personalizes your experience." |
| **Chat with Thera** | "Talk to your AI companion anytime. Thera listens without judgment and offers gentle guidance when you need it." |
| **Guided Tracks** | "Structured learning paths designed by mental health experts. Work through topics like anxiety, burnout, or relationships at your own pace." |
| **Peer Circles** | "Join moderated group sessions with others facing similar challenges. Share experiences and learn from each other in a safe space." |
| **Clinical Assessments** | "Evidence-based questionnaires (PHQ-9, GAD-7, WHO-5) to measure depression, anxiety, and well-being over time." |
| **Daily Skill Practice** | "Short exercises like breathing techniques and grounding. Practice builds your mental health toolkit." |
| **Mood Trends** | "See how your mood and stress change over time. Patterns help you understand what affects your well-being." |
| **Focus Areas** | "AI-generated insights about your progress and areas to prioritize based on your goals and check-ins." |
| **Daily Quote** | "Personalized motivational content based on what you're working through." |
| **Favorites** | "Quick access to skills, modules, or tools you've marked as favorites." |
| **Upcoming Session** | "Your next scheduled peer circle session. Join live for group support." |

### 2.3 Files to Update

Add `<FeatureInfo>` component to card titles in:

- `src/components/dashboard/DailyCheckInCard.tsx`
- `src/components/dashboard/AISupportBanner.tsx`
- `src/components/dashboard/GuidedTracksCard.tsx`
- `src/components/dashboard/PeerCirclesCard.tsx`
- `src/components/dashboard/TrendChart.tsx`
- `src/components/dashboard/FocusAreas.tsx`
- `src/components/dashboard/DailyQuote.tsx`
- `src/components/dashboard/FavoritesSection.tsx`
- `src/components/dashboard/UpcomingCircleSession.tsx`
- `src/components/assessments/AssessmentCard.tsx`
- `src/components/skills/DailySkillSuggestion.tsx`

---

## Implementation Order

| Step | Task | Files |
|------|------|-------|
| 1 | Create `FeatureInfo` component | `src/components/ui/feature-info.tsx` |
| 2 | Add i18n keys for all feature descriptions | `src/i18n/locales/en/dashboard.json`, `ar/dashboard.json` |
| 3 | Add `<FeatureInfo>` to all dashboard cards | 11 component files |
| 4 | Create `usePersonalizedGreeting` hook | `src/hooks/usePersonalizedGreeting.ts` |
| 5 | Update SupportChatContainer with dynamic greeting | `src/components/support/SupportChatContainer.tsx` |
| 6 | Enhance support-chat system prompt with style adaptation | `supabase/functions/support-chat/index.ts` |
| 7 | Database migration for pattern fields | SQL migration |
| 8 | Add pattern detection logic | Edge function or hook |

---

## Expected User Experience

After implementation:
- Every feature will have a `[?]` icon users can hover/tap to understand what it does
- New users immediately understand the purpose of each tool
- Thera greets users personally based on their recent state
- Conversations feel more personalized to the user's preferred support style
- The app acknowledges patterns like "rough Mondays" naturally

---

## Technical Notes

- Feature info uses existing `Tooltip` component from Radix UI
- Personalized greeting fetches user context once on chat open (minimal DB queries)
- Support style adaptation requires no new API calls, just enhanced prompting
- All new strings will be added to i18n for translation support
