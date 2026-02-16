# Premium Gating + Navigation Rename + Additional Features

## 1. Rename "nav.growth" to "My Progress"

The mobile bottom nav references `nav.growth` but this key is missing from all locale files, so it currently shows the raw key. We will:

- Add `"growth": "My Progress"` to all 7 locale files (en, zh, de, pt, ja, hi + any others)
- Also update the Growth page header title from "Growth" to "My Progress"
- This better communicates value to users than the generic "Growth"

## 2. Premium-Gate the New Dashboard Features

Wrap the three new retention features behind premium checks using the existing `PremiumGate` component pattern:

**Daily Wellness Goals** -- Free users see a teaser card with a lock icon and upgrade prompt instead of the full progress ring and checklist.

**Mood Goal Tracker** -- Free users see a locked card explaining the mood goal feature with an upgrade CTA.

**Welcome Back Modal** -- This stays free. It is a re-engagement tool that benefits retention for all users, and gating it would be counterproductive (you want lapsed free users to come back too).

To support this, we will add two new feature keys to `PremiumGate`:

- `daily_goals` -- for the Daily Wellness Goals card
- `mood_goals` -- for the Mood Goal Tracker card

Each with appropriate icon, title, description, and benefits list.

## 3. Additional High-Value Features to Consider

Beyond the existing plan, here are features that would further improve TheraLink:


| Feature                       | Description                                                                                               | Impact                          |
| ----------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------- |
| **Therapist-Shared Progress** | Let users opt-in to share their Growth dashboard with their connected therapist                           | High -- bridges app and therapy |
| &nbsp;                        | &nbsp;                                                                                                    | &nbsp;                          |
| **Smart Nudge Timing**        | Use check-in history to learn each user's optimal notification time                                       | High -- personalized engagement |
| **Mood Journal Prompts**      | AI-generated daily prompts based on recent mood patterns ("You've been stressed -- try writing about...") | High -- makes journaling easier |
| &nbsp;                        | &nbsp;                                                                                                    | &nbsp;                          |


## Technical Details

### PremiumGate Changes (src/components/subscription/PremiumGate.tsx)

- Add `daily_goals` and `mood_goals` to the `feature` union type
- Add corresponding config entries with icon (Target), title, description, and benefits

### Dashboard Changes (src/pages/Dashboard.tsx)

- Wrap `DailyWellnessGoals` in `<PremiumGate feature="daily_goals" compact>`
- Wrap `MoodGoalTracker` in `<PremiumGate feature="mood_goals" compact>`
- `WelcomeBackModal` remains ungated

### Locale File Updates (all 7 languages)

- Add `"growth": "My Progress"` to `nav` section in en, zh, de, pt, ja, hi common.json files

### Growth Page (src/pages/Growth.tsx)

- Update header title from hardcoded "Growth" to use `t('nav.growth')` for consistency