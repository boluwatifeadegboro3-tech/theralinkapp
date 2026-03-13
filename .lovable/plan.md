
## Diagnosis: Why Theralink can feel like a task

Looking at the current dashboard structure, I can identify the core tension:

**The dashboard has ~15+ distinct components stacked vertically** — Daily Goals, Mood Goal, Weekly Challenge, Quote, Streak, Spiral History, Wellness Report, Banners, Insights, Quick Actions, Therapist cards, Assessments, Skills, Circles, Favorites, Recommendations... It reads like a **to-do list**, not a companion.

The **check-in** flow is functional but still form-like. The **SupportChat** is rich but hidden behind navigation. The experience doesn't have a clear emotional "center of gravity" pulling users in.

---

## Root Causes

1. **Too many widgets, not enough personality.** The dashboard greets users then immediately dumps a task list at them. There's no warmth or moment of arrival.

2. **Static content.** The quote is the only "surprise" element. Everything else looks identical every time — same cards, same order, same layout.

3. **Progress feels like obligation.** "Daily Wellness Goals" with a progress ring and strikethrough items mirrors a work tracker. "0/5 completed" creates guilt, not motivation.

4. **No delight micro-moments.** Beyond confetti on full completion, there's no unexpected joy — no personality between interactions, no "nice, that took courage" moment after a hard check-in.

5. **The most engaging feature (Thera chat) requires deliberate navigation.** It's behind `/support-chat`, not ambient on the dashboard.

---

## Proposed Fix: "Theralink feels like a friend, not a planner"

Three changes, in increasing impact order:

### 1. Dashboard Focus Mode — "One thing today"
Replace the stacked goal/challenge/tracker widgets with a single **"Today's Focus"** card that surfaces only the single most important action based on the user's current state and history. Show the goals ring as a secondary summary beneath it, not the headline.

- If no check-in today → "How are you feeling?" (tap to start check-in inline)
- If checked in low mood → "Try a 2-minute breathing reset"
- If on a track → "Continue your track — Module 3 of 8"
- If everything done → Celebration + reflection prompt

### 2. Micro-moments of warmth — "Thera speaks"
After key actions (check-in saved, module completed, challenge done), instead of just a toast, show a brief **Thera response card** — a 1–2 sentence warm reaction that disappears after a few seconds. Uses existing Thera personality from memory.

Examples:
- After low-mood check-in: "That took courage to log. Be gentle with yourself today."
- After completing a module: "You keep showing up. That matters more than you know."
- After a streak milestone: "7 days in a row. Not because you had to — because you chose to."

This uses `framer-motion` + `AnimatePresence` — no backend needed, strings defined locally.

### 3. Reduce Dashboard Clutter — Smart Visibility Rules
Apply visibility rules so cards only appear when they're actually relevant:

| Component | Show when |
|---|---|
| `WeeklyChallengeCard` | Only if active challenge AND user has done ≥1 check-in this week |
| `SpiralHistoryCard` | Only if user has ≥1 spiral session in last 14 days |
| `WeeklyEmotionalReport` | Current: Sundays only — keep this |
| `ConsistencyNudgeBanner` | Only if away ≥2 days (already gated, just more strictly) |
| `ReferralBanner` | Only after ≥7 days on platform |
| `PremiumUpgradeBanner` | Only if user has used ≥3 features |

---

## Implementation Plan

**Phase 1: Dashboard Focus Card** (~3 files)
- Create `src/components/dashboard/TodayFocusCard.tsx` — smart single-action card
- It reads: `todayCheckedIn`, `activeTrackInfo`, `lastCheckInDaysAgo`, mood from last check-in
- Replace the top of the dashboard grid (above DailyWellnessGoals) with this card
- DailyWellnessGoals ring becomes a collapsible "progress details" below it

**Phase 2: Thera Micro-Moments** (~2 files)
- Create `src/components/feedback/TheraMoment.tsx` — animated warm message overlay
- Hook into check-in completion (`CheckIn.tsx`) and module completion (`Tracks.tsx`) to show a contextual Thera message for 5s then fade out

**Phase 3: Smart Card Visibility** (~1 file)
- Update `Dashboard.tsx` to add the visibility conditions above to reduce the "wall of widgets" effect

---

## Files to change
- `src/components/dashboard/TodayFocusCard.tsx` — new
- `src/components/feedback/TheraMoment.tsx` — new
- `src/pages/Dashboard.tsx` — integrate focus card + smart visibility rules
- `src/pages/CheckIn.tsx` — trigger Thera moment post-submission
- `src/components/dashboard/DailyWellnessGoals.tsx` — make ring a detail, not headline
