

## Make Everything Translate When Language Changes

### Current State
- **Full translations (17 namespaces)**: English, Spanish, French, Arabic
- **Partial translations (3 of 17 namespaces)**: German, Portuguese, Chinese, Hindi, Japanese
- **No translations at all**: Korean, Russian, Turkish, Italian, Dutch, Indonesian
- **Hardcoded English strings**: Found in 66+ component files (placeholders, titles, labels, emergency content, etc.)

### The Problem
There are two distinct gaps:
1. **Missing translation files** — 6 languages have zero files; 5 languages only have `common`, `auth`, `dashboard`
2. **Hardcoded strings in components** — Many components don't use `useTranslation` at all (emergency tools, spiral content, exposure ladder, feedback button, therapist forms, conversation lists, etc.)

### Plan

#### Phase 1: Generate missing translation files for all languages
For each of the 11 non-English languages, generate all 17 namespace JSON files by translating the English baseline. This will be done using an AI model via an edge function or script to produce accurate translations.

**Languages needing full sets (14 files each):** de, pt, zh, hi, ja
**Languages needing all 17 files:** ko, ru, tr, it, nl, id

Total: ~160 JSON files to create.

#### Phase 2: Register all new translation files in `src/i18n/index.ts`
Import every new JSON file and add it to the `resources` object so i18next can serve them.

#### Phase 3: Audit and fix hardcoded strings in components
Systematically go through components with hardcoded English text and replace them with `t()` calls. Key areas:
- Emergency/spiral content (`src/components/emergency/spiral/content.ts`)
- Therapist header, task manager, application form
- Feedback button, conversation list, exposure ladder
- Dashboard components (TodaysPractice, etc.)
- All `placeholder=`, `title=`, and inline string literals

#### Phase 4: Add emergency/spiral namespace
Create a new `emergency` namespace for crisis-related content (spiral feelings, containment messages) since these are currently plain English constants.

### Scope & Approach
Given the massive volume (~160 files + dozens of component edits), I will:
1. Generate translations in batches by language using AI translation
2. Wire them into i18n/index.ts
3. Fix hardcoded strings in components, prioritizing user-facing pages

This is a multi-step implementation that will take several iterations. Shall I start with Phase 1 (generating the missing translation files)?

