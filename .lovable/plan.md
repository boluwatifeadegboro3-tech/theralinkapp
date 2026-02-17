## Improve Daily Wellness Goals and 7-Day Reset

### Problem

1. **Wellness Goals** show a static checklist but don't tell users **where to go** to complete each goal -- there's no way to tap a goal and be taken to the relevant feature.
2. **7-Day Reset banner** is minimal -- it shows the day title but lacks a preview of what the exercise involves or why it matters, making it easy to skip.

---

### Changes

#### 1. Daily Wellness Goals -- Add Actionable Links

Each goal item becomes tappable, linking to the relevant page:


| Goal               | Links to                                             |
| ------------------ | ---------------------------------------------------- |
| Daily check-in     | `/check-in`                                          |
| Practice a skill   | `/skills`                                            |
| Read daily quote   | Scrolls to quote on dashboard (or opens quote modal) |
| Write a reflection | `/check-in` (with reflection focus)                  |


- Incomplete goals get a "Go" arrow icon and are wrapped in a `Link` or `onClick` handler
- Completed goals stay as-is (struck through, no link)
- A subtle helper text appears below the list: "Tap any goal to get started"

#### 2. Daily Wellness Goals -- Visual Polish

- Add the goal emoji/icon from the hook data (`icon` field) next to each label
- Add a gentle pulse animation on the first incomplete goal to draw attention
- When all goals are at 0%, show an encouraging "Start with a check-in" CTA button

#### 3. 7-Day Reset Banner -- Richer Content

Enhance the `StabilitySprintBanner` with:

- **Today's exercise preview**: Show the `subtitle` from `SPRINT_DAYS` (e.g., "List your top 3 stressors and tag their intensity")
- **Time estimate badge**: "3-5 min" pill to lower commitment anxiety
- **Day progress dots** inline (reuse `SprintProgress` component) even before starting -- shown grayed out to preview the 7-day journey
- **Motivational micro-copy** that changes based on progress:
  - Not started: "Most people feel a difference by Day 3"
  - Day 1-3: "You're building momentum"
  - Day 4-6: "Over halfway there!"
  - Day 7: "Final day -- let's celebrate"

---

### Technical Details

**Files modified:**

1. `**src/components/dashboard/DailyWellnessGoals.tsx**`
  - Import `Link` from `react-router-dom` and `ArrowRight` from lucide
  - Add a `route` field mapping for each goal ID
  - Wrap incomplete goal rows in `Link` components pointing to the correct route
  - Add helper text "Tap any goal to get started" when percentage is 0
  - Show goal icons from the hook data
2. `**src/hooks/useDailyGoals.ts**`
  - Add a `route` property to the `DailyGoal` interface
  - Map each goal to its destination: `checkin -> /check-in`, `skill -> /skills`, `quote -> #quote` (anchor), `journal -> /check-in`
3. `**src/components/sprint/StabilitySprintBanner.tsx**`
  - Show `todayInfo.subtitle` below the title
  - Add a "3-5 min" `Badge` component
  - Show `SprintProgress` dots even when sprint hasn't started (all grayed out) to preview the journey
  - Add dynamic motivational text based on `currentDay`

No database or backend changes required.

Change the email logo to just the logo without the white background, And the 7 day rest should start from day 1 and shouldn't proceed to the next day till a user completes the first day and 24 hours after completing, the next day should open it