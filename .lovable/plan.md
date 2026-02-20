

## Fix Skill Library Missing Translations

### Problem

The Skill Library page shows raw translation keys with dots (like `categories.behavioral`, `difficulty.beginner`, `practice.beginPractice`, `streak.day`, `search.placeholder`, `description`) instead of proper English text. This happens because the translation file `src/i18n/locales/en/skills.json` is missing many keys that the components reference.

### What's Missing

Here are all the translation keys used in code but not present in the JSON file:

**SkillLibrary.tsx:**
- `description` (page subtitle)
- `search.placeholder`
- `search.noResults`
- `search.clearSearch`

**SkillCard.tsx:**
- `categories.behavioral`
- `categories.social`
- `difficulty.beginner`
- `difficulty.intermediate`
- `difficulty.advanced`
- `card.confidence`

**SkillStreakBadge.tsx:**
- `streak.day` (singular)
- `streak.days` (plural -- exists as `streak.days` with `{{count}}` format but component uses it differently)
- `streak.startStreak`

**SkillPracticeModal.tsx:**
- `practice.beginPractice`
- `practice.quickReference`
- `practice.donePracticing`
- `practice.niceWork`
- `practice.practicedFor`
- `practice.confidenceQuestion`
- `practice.reflectionsQuestion`
- `practice.reflectionsPlaceholder`
- `practice.logPractice`

### Fix

Update `src/i18n/locales/en/skills.json` to add all missing keys with clear, user-friendly English text. The descriptions will be warm and explanatory (not terse), matching the therapeutic tone of the app.

### Updated Translation Keys

| Key | Text |
|-----|------|
| `description` | "Explore {{count}} skills to help you manage stress, emotions, and build resilience" |
| `search.placeholder` | "Search skills by name or description..." |
| `search.noResults` | "No skills found matching your search" |
| `search.clearSearch` | "Clear search" |
| `categories.behavioral` | "Behavioral" |
| `categories.social` | "Social" |
| `difficulty.beginner` | "Beginner" |
| `difficulty.intermediate` | "Intermediate" |
| `difficulty.advanced` | "Advanced" |
| `card.confidence` | "Confidence: {{level}}/5" |
| `streak.day` | "day streak" |
| `streak.days` | "day streak" |
| `streak.startStreak` | "Start a streak!" |
| `practice.beginPractice` | "Begin Practice" |
| `practice.quickReference` | "Quick Reference" |
| `practice.donePracticing` | "Done Practicing" |
| `practice.niceWork` | "Nice work!" |
| `practice.practicedFor` | "You practiced for {{time}}" |
| `practice.confidenceQuestion` | "How confident do you feel using this skill?" |
| `practice.reflectionsQuestion` | "Any reflections or notes?" |
| `practice.reflectionsPlaceholder` | "How did it go? What did you notice?" |
| `practice.logPractice` | "Log Practice" |

### File Changed

| File | Action |
|------|--------|
| `src/i18n/locales/en/skills.json` | Add all missing translation keys |

Single file change -- no code logic changes needed.
