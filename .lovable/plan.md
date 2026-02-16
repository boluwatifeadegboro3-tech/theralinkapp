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

### 1. Daily Wellness Goals with Progress Ring

**Problem**: Users have no daily "mission" to complete. There's nothing pulling them back each day beyond a check-in nudge.

**Solution**: A prominent "Today's Goals" card on the Dashboard with a visual progress ring (0-100%) that fills as users complete daily micro-actions:

- Complete daily check-in (40%)
- Practice one skill or use one tool (30%)
- Read daily quote (15%)
- Journal entry or reflection (15%)

**Why it works**: Creates a daily "completion loop" -- the most proven retention mechanic in consumer apps. The visual progress ring creates urgency to hit 100%.

**Technical scope**:

- New component: `DailyWellnessGoals.tsx` on Dashboard
- New hook: `useDailyGoals.ts` (reads from existing tables -- no new DB tables needed, tracks completion in localStorage per day)
- Progress ring using existing recharts `PieChart` or a simple SVG ring

---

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



---

### 4. Personalized "Welcome Back" Experience

**Problem**: When users return after 2+ days away, they see the same dashboard. There's no acknowledgment of their absence or gentle re-onboarding.

**Solution**: A warm, adaptive "Welcome Back" modal that:

- Acknowledges time away without guilt ("We're glad you're here")
- Shows what they missed (new quotes, any circle activity)
- Offers a quick 1-tap action to re-engage (quick check-in, breathing exercise, or continue their track)
- Adapts tone based on how long they were away (2 days vs 2 weeks)

**Why it works**: Reduces friction for returning users. The existing `ConsistencyNudgeBanner` is passive -- this is an active, empathetic intervention.

**Technical scope**:

- New component: `WelcomeBackModal.tsx` (shown once per return visit after 2+ day gap)
- Uses existing `lastCheckInDaysAgo` from Dashboard data
- Tracks dismissal in `sessionStorage` so it only shows once per session

---

### 5. Weekly Wellness Challenge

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


| #      | Feature              | Impact                   | Effort               | Priority  |
| ------ | -------------------- | ------------------------ | -------------------- | --------- |
| 1      | Daily Wellness Goals | Very High (daily loop)   | Low (no DB changes)  | Do First  |
| 2      | Welcome Back Modal   | High (re-engagement)     | Low (no DB changes)  | Do Second |
| 3      | Mood Goal Setting    | High (commitment)        | Medium (1 DB column) | Do Third  |
| &nbsp; | &nbsp;               | &nbsp;                   | &nbsp;               | &nbsp;    |
| 5      | Weekly Challenges    | High (ongoing structure) | Higher (new tables)  | Do Fifth  |


---

## Technical Notes

- Features 1 and 2 require zero database changes -- they can be built entirely with existing data and localStorage/sessionStorage
- Feature 3 needs one nullable column added to `profiles`
- Feature 5 needs two new tables with RLS policies
- All components follow existing patterns: Card-based UI, Tailwind styling, framer-motion animations, mobile-first with 64x48px touch targets
- Confetti integration via existing `canvas-confetti` package
- Share functionality uses existing `html2canvas` + Web Share API