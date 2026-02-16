# Theralink Retention Upgrades

After auditing the full codebase, here are the biggest gaps and highest-impact additions to drive daily engagement, habit formation, and long-term retention.

---

## What Already Exists (No Need to Rebuild)

- Check-in streaks and consistency nudges
- Achievement/badge system with confetti
- Re-engagement emails (24h + every 2 days)
- Push notifications (quotes, nudges, streak-at-risk)
- Stability Sprint (7-day onboarding program)
- Growth analytics with milestones
- Referral system

---

## What's Missing (5 High-Impact Features)

### 1. ✅ Daily Wellness Goals with Progress Ring — DONE

- `src/hooks/useDailyGoals.ts` — queries check-ins, skill practice, quote read (localStorage), and reflections
- `src/components/dashboard/DailyWellnessGoals.tsx` — SVG progress ring + goal checklist
- Integrated on Dashboard below DailyQuote
- DailyQuote now marks `quote_read_${today}` in localStorage

### 2. Mood Goal Setting and Tracking

**Problem**: Users check in daily but have no target to work toward. There's no "I want to feel better" translated into a measurable goal.

**Solution**: Let users set a personal mood goal (e.g., "I want my average mood to be 7+ this week") from the Growth page or Profile. Show progress toward that goal with a simple tracker on Dashboard.

**Why it works**: Goal-setting creates commitment and gives meaning to daily check-ins. Hitting the goal triggers celebration (confetti + achievement unlock).

**Technical scope**:

- New DB column: `profiles.mood_goal_target` (integer, nullable)
- New component: `MoodGoalTracker.tsx` on Dashboard
- Integration with existing `useGrowthData` for weekly average calculation
- Achievement trigger when goal is hit for a full week

---

### 3. ✅ Personalized "Welcome Back" Experience — DONE

- `src/components/dashboard/WelcomeBackModal.tsx` — adaptive modal with 3 tone levels
- Triggers on 2+ day absence, dismisses via sessionStorage
- Offers quick check-in, breathing exercise, or continue track

---

### 4. Weekly Wellness Challenge

**Problem**: After the 7-day Stability Sprint ends, there's no structured program keeping users engaged. The app becomes "open-ended" which leads to drop-off.

**Solution**: Rotating weekly micro-challenges that give users a specific focus:

- "Gratitude Week": Log 3 things you're grateful for in each check-in
- "Breathing Week": Complete 5 calming sessions
- "Pattern Week": Check in every day to unlock your pattern insights
- "Kindness Week": Practice one self-compassion skill daily

Show progress on Dashboard with a themed card. Completing a challenge unlocks a unique badge.

**Why it works**: Provides ongoing structure after Sprint ends. Creates a reason to return daily with variety. Taps into the existing achievement system.

**Technical scope**:

- New DB table: `weekly_challenges` (challenge definitions) and `user_challenge_progress` (user state)
- New component: `WeeklyChallengeCard.tsx` on Dashboard
- New hook: `useWeeklyChallenge.ts`
- Challenges rotate automatically based on week number
- Integration with existing achievement system for completion badges

---

## Priority Order


| #      | Feature              | Impact                   | Effort               | Status    |
| ------ | -------------------- | ------------------------ | -------------------- | --------- |
| 1      | Daily Wellness Goals | Very High (daily loop)   | Low (no DB changes)  | ✅ Done   |
| 2      | Welcome Back Modal   | High (re-engagement)     | Low (no DB changes)  | ✅ Done   |
| 3      | Mood Goal Setting    | High (commitment)        | Medium (1 DB column) | Up Next   |
| 4      | Weekly Challenges    | High (ongoing structure) | Higher (new tables)  | Planned   |


---

## Technical Notes

- Features 1 and 2 require zero database changes -- they can be built entirely with existing data and localStorage/sessionStorage
- Feature 3 needs one nullable column added to `profiles`
- Feature 4 needs two new tables with RLS policies
- All components follow existing patterns: Card-based UI, Tailwind styling, framer-motion animations, mobile-first with 64x48px touch targets
- Confetti integration via existing `canvas-confetti` package
- Share functionality uses existing `html2canvas` + Web Share API
