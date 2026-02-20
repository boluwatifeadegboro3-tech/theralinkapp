

## Make Skill Library and Instructions More Explanatory

### Overview

Enhance the Skill Library page and the practice modal with richer, more descriptive text so users clearly understand what each section does, how to use skills, and what to expect during practice.

### Changes

**1. Richer English Translations (`src/i18n/locales/en/skills.json`)**

Update labels and add new keys to be warm, descriptive, and guiding:

| Key | Current | New |
|-----|---------|-----|
| `header.title` | "Skill Library" | "Your Skill Library" |
| `description` | "Explore {{count}} skills..." | "Your personal toolkit of {{count}} therapeutic skills. Each skill is a practical exercise you can use anytime to manage stress, regulate emotions, and build resilience. Tap any skill to learn more and start practicing." |
| `search.placeholder` | "Search skills by name or description..." | "Search by skill name, category, or what you need help with..." |
| `search.noResults` | "No skills found matching your search" | "We couldn't find any skills matching your search. Try a different keyword or browse by category above." |
| `card.practice` | "Practice" | "Start Practicing" |
| `card.practiced` | "Practiced {{count}} times" | "You've practiced this {{count}} times" |
| `practice.instructions` | "Instructions" | "Step-by-Step Instructions" |
| `practice.beginPractice` | "Begin Practice" | "I'm Ready -- Begin Practice" |
| `practice.quickReference` | "Quick Reference" | "Step-by-Step Guide (follow along)" |
| `practice.donePracticing` | "Done Practicing" | "I'm Done -- Finish Practice" |
| `practice.niceWork` | "Nice work!" | "Great job completing your practice!" |
| `practice.practicedFor` | "You practiced for {{time}}" | "You spent {{time}} on this skill -- every moment counts toward building resilience." |
| `practice.confidenceQuestion` | "How confident do you feel using this skill?" | "On a scale of 1 to 5, how confident do you feel about using this skill on your own next time?" |
| `practice.reflectionsQuestion` | "Any reflections or notes?" | "Take a moment to reflect -- what did you notice during this practice?" |
| `practice.reflectionsPlaceholder` | "How did it go? What did you notice?" | "For example: How did your body feel? Did any thoughts come up? Was anything surprising or challenging?" |
| `practice.logPractice` | "Log Practice" | "Save and Log This Practice" |
| `streak.startStreak` | "Start a streak!" | "Practice a skill today to start your streak!" |
| `streak.keepGoing` | "Keep it going!" | "You're on a roll -- keep your streak going!" |

Add new keys:
- `categories.description` -- "Filter skills by category to find what works best for your current needs"
- `practice.introHint` -- "Read through the instructions below, then tap begin when you're ready. There's no rush -- go at your own pace."
- `practice.timerHint` -- "The timer is just for tracking -- take as long as you need. Pause anytime."

**2. Skill Library Page Layout (`src/pages/SkillLibrary.tsx`)**

- Add the new `practice.introHint` text below the category tabs as a small helper line
- Show the `categories.description` hint text under the category filter tabs
- Make the page subtitle (`description`) more prominent (change from `text-sm` to `text-base`)

**3. Practice Modal (`src/components/skills/SkillPracticeModal.tsx`)**

- Add `practice.introHint` as a guiding note between the instructions box and the "Begin Practice" button on the intro step
- Add `practice.timerHint` as a small helper text under the timer on the practice step
- Show numbered steps more clearly in instructions (prefix each instruction with its step number if not already numbered)

**4. Skill Card (`src/components/skills/SkillCard.tsx`)**

- Remove `line-clamp-2` on the description so users can see the full description text
- Change to `line-clamp-3` as a compromise to show more text while keeping the grid tidy

### Files Changed

| File | Change |
|------|--------|
| `src/i18n/locales/en/skills.json` | Update existing keys with explanatory text, add 3 new keys |
| `src/pages/SkillLibrary.tsx` | Add helper text under subtitle and category tabs |
| `src/components/skills/SkillPracticeModal.tsx` | Add intro hint and timer hint text |
| `src/components/skills/SkillCard.tsx` | Change `line-clamp-2` to `line-clamp-3` for descriptions |

