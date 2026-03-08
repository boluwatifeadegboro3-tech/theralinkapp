
## Scope Analysis

**5 features requested:**
1. **Progress sharing / export** — Progress PDF export exists (ProgressReportGenerator), but no shareable card/link system exists
2. **Therapist onboarding** — No guided walkthrough for new therapists exists after approval
3. **Skill completion tracking** — `skill_practice_log` and `skill_practice_streaks` exist. `SkillCard` shows `practiceCount` but no "completed X skills total" summary or milestone on the Growth page
4. **Journaling prompts** — Journal page exists, but zero prompt/template system
5. **Push notification reminders** — `checkin_reminder_enabled` preference exists in DB/UI but no corresponding edge function `send-checkin-reminder` exists; the three wellness nudges work but daily check-in reminder push never fires

---

## Plan

### 1. Progress Sharing — Shareable Progress Card
**What:** Add a "Share Progress" card on the Growth page that generates a branded PNG using `html2canvas` (already installed) and uses the Web Share API. Card shows avg mood, streak, check-in count, and top feeling tag.

**Files:**
- Create `src/components/growth/ShareableProgressCard.tsx` — card UI + html2canvas export logic
- Edit `src/pages/Growth.tsx` — add `<ShareableProgressCard>` below `MoodSummaryCard`

---

### 2. Therapist Onboarding Walkthrough
**What:** A multi-step dismissible modal that auto-shows once on first visit to `/therapist` for newly approved therapists. Steps: Welcome → Invite your first client → Set availability → Explore workspace → Done. Uses `localStorage` key `therapist_tour_seen` to avoid repeating.

**Files:**
- Create `src/components/therapist/TherapistOnboardingTour.tsx` — 5-step stepper modal
- Edit `src/pages/Therapist.tsx` — mount `<TherapistOnboardingTour>` and set seen flag

---

### 3. Skill Completion Tracking
**What:** Add a "Skills Mastered" section to the Growth page showing total unique skills practiced, total sessions, and milestone badges (5, 10, 25 skills). Also add a per-skill "mastery" indicator to `SkillCard` that shows a ✓ badge when practiced ≥3 times.

**Files:**
- Create `src/components/skills/SkillMasteryBadge.tsx` — small ✓ chip when count ≥ 3
- Create `src/components/growth/SkillCompletionSummary.tsx` — unique skills count, total sessions, milestone progress bar
- Edit `src/pages/Growth.tsx` — add `<SkillCompletionSummary>` with data from `useSkillPractice`
- Edit `src/components/skills/SkillCard.tsx` — add `SkillMasteryBadge` when `practiceCount >= 3`

---

### 4. Journaling Prompts
**What:** Add a "Need inspiration?" prompt area at the top of the check-in reflection field and on the Journal page. Shows 3 rotating context-aware prompts (based on time of day + last mood if available). User can tap a prompt to pre-fill the reflection textarea.

**Files:**
- Create `src/components/journal/JournalPrompts.tsx` — prompt chips component with ~20 prompts sorted by morning/evening/neutral, filtered by mood tier
- Edit `src/pages/CheckIn.tsx` — inject `<JournalPrompts>` above the reflection textarea, wires `onSelect` to set the field value
- Edit `src/pages/Journal.tsx` — add a "Start a new reflection" CTA card using prompts (links to /check-in with a prompt pre-loaded via query param)

---

### 5. Daily Check-in Reminder Push Notification
**What:** The `checkin_reminder_enabled` preference already exists. Create the missing edge function `send-checkin-reminder` that runs daily and sends a push to users who: (a) have `checkin_reminder_enabled = true`, (b) have a push subscription, and (c) have **not** checked in today. This avoids bothering users who already checked in.

**Files:**
- Create `supabase/functions/send-checkin-reminder/index.ts` — reuses VAPID pattern from `send-wellness-nudge`, queries `user_preferences` for opt-ins, cross-checks `check_ins` for today's date, sends push
- Edit `supabase/config.toml` — add `[functions.send-checkin-reminder]` block

---

## Implementation Order
1. `send-checkin-reminder` edge function (backend, no UI needed)
2. Journaling prompts (self-contained, high user value)
3. Skill completion tracking (builds on existing hooks)
4. Progress sharing card (html2canvas already used in the codebase)
5. Therapist onboarding tour (modal, last)

---

## Database Changes
None required — all five features use existing tables: `user_preferences`, `push_subscriptions`, `check_ins`, `skill_practice_log`, `skill_practice_streaks`. No migrations needed.
