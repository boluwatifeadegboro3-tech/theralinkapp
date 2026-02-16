# Next High-Impact Improvements for TheraLink

After auditing the full codebase, here are the remaining gaps and improvements grouped by category.

---

## A. Weekly Wellness Challenges (from approved plan -- not yet built)

This was item #5 in the original retention plan. After the Stability Sprint ends, users have no structured program. Rotating weekly micro-challenges fill that gap.

**Challenges rotate automatically each week:**

- "Gratitude Week" -- Log 3 things you're grateful for
- "Breathing Week" -- Complete 5 calming sessions
- "Pattern Week" -- Check in every day to see patterns
- "Kindness Week" -- Practice one self-compassion skill daily
- "Reflection Week" -- Write a journal reflection each day

**What we build:**

- Two new database tables: `weekly_challenges` (definitions) and `user_challenge_progress` (per-user state)
- `WeeklyChallengeCard.tsx` on the Dashboard showing the active challenge, progress bar, and days remaining
- `useWeeklyChallenge.ts` hook to auto-select the current week's challenge and track progress
- Achievement badge unlock when a challenge is completed
- Premium-gated via `PremiumGate`

---

## B. Mood Journal Prompts (AI-powered)

Currently, the check-in reflection field is blank -- users often skip it because they don't know what to write.

**Solution:** Show an AI-generated prompt based on recent mood patterns before the reflection field. Examples:

- After 3 days of high stress: "What's one thing you could let go of today?"
- After a mood dip: "When did you last feel at peace? What were you doing?"
- After a streak: "You've been consistent -- what's motivating you right now?"

**What we build:**

- `MoodJournalPrompt.tsx` component shown in the check-in flow
- A backend function using Lovable AI (Gemini Flash) that takes the last 5 check-ins and returns a one-sentence prompt
- Cache the daily prompt in localStorage so the AI call only happens once per day
- Premium-gated -- free users see a static default prompt

---



---

## D. Quick Wins (polish and UX)

1. **Hardcoded English strings** -- Several components still have hardcoded English ("View Journal", "Your Week in Review", "Got it", etc.) instead of using i18n. We should move these to translation files.
2. **Empty state improvements** -- The Growth page shows a plain text empty state. We could add an illustration and a CTA button linking to the first check-in.
3. **Animate dashboard cards** -- Add `framer-motion` entrance animations to the Daily Wellness Goals, Mood Goal, and Weekly Challenge cards for a more polished feel.

---

## Recommended Priority


| #      | Feature                       | Impact                         | Effort                             |
| ------ | ----------------------------- | ------------------------------ | ---------------------------------- |
| 1      | Weekly Wellness Challenges    | High (ongoing structure)       | Medium (2 tables + component)      |
| 2      | Mood Journal Prompts          | High (makes journaling easier) | Medium (edge function + component) |
| &nbsp; | &nbsp;                        | &nbsp;                         | &nbsp;                             |
| 3      | Quick Wins (i18n, animations) | Medium (polish)                | Low                                |


---

## Technical Details

### Weekly Challenges -- Database Schema

```text
weekly_challenges
  id            uuid PK
  title         text         -- "Gratitude Week"
  description   text         -- explanation
  goal_type     text         -- "check_in_count", "skill_practice", "reflection_count", "calm_session"
  goal_count    integer      -- e.g. 5
  week_number   integer      -- 1-52 rotation
  badge_name    text         -- achievement to unlock
  created_at    timestamptz

user_challenge_progress
  id            uuid PK
  user_id       uuid FK profiles
  challenge_id  uuid FK weekly_challenges
  week_start    date         -- ISO week start
  current_count integer DEFAULT 0
  completed     boolean DEFAULT false
  created_at    timestamptz
  UNIQUE(user_id, challenge_id, week_start)
```

Both tables will have RLS: users can only read/write their own progress rows.

### Mood Journal Prompts -- Edge Function

- New edge function `generate-journal-prompt` that accepts recent check-in data
- Uses Lovable AI (Gemini 2.5 Flash Lite) for fast, low-cost prompt generation
- Returns a single sentence prompt
- Called once per day, cached in localStorage

### Shareable Cards -- Component

- Renders a hidden div with the card design
- Uses `html2canvas` (already installed) to capture
- Exposes a share/download button
- Integrates into existing `MilestoneCelebration.tsx`

### Files to Create/Modify

**New files:**

- `src/components/dashboard/WeeklyChallengeCard.tsx`
- `src/hooks/useWeeklyChallenge.ts`
- `src/components/checkin/MoodJournalPrompt.tsx`
- `src/components/growth/ShareableProgressCard.tsx`
- `supabase/functions/generate-journal-prompt/index.ts`

**Modified files:**

- `src/pages/Dashboard.tsx` -- add WeeklyChallengeCard
- `src/components/subscription/PremiumGate.tsx` -- add `weekly_challenges` and `journal_prompts` features
- `src/components/growth/MilestoneCelebration.tsx` -- add share button
- Various locale files -- fix hardcoded English strings
