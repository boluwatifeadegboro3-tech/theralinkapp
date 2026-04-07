

## Landing Page Hero Updates — 3 Changes

### 1. Update Sub-headline Text
In `src/pages/Landing.tsx` (line 311), change the default (no audience) sub-headline from:
> "Manage clients, reduce admin, support clients between sessions, and grow your practice — all in one platform."

to:
> "Reduce admin, manage your caseload, support clients between sessions, and grow your practice — all in one platform."

Also update `src/i18n/locales/en/landing.json` `hero.subheadline` to match.

### 2. Add 3 Benefit Blocks Below Hero
Insert a new section immediately after the hero `</section>` (line 353) and before the audience-specific sections (line 355). Three simple cards in a row:

| Icon | Title | Description |
|---|---|---|
| ClipboardList | Reduce admin load | Spend less time on notes and organisation. |
| HeartHandshake | Support clients between sessions | Track mood, reflections, and progress easily. |
| TrendingUp | Grow your practice | Get discovered and manage your caseload in one place. |

Styled as a `grid grid-cols-1 md:grid-cols-3 gap-6` section with subtle cards matching the existing design language.

### 3. Add "Built for" Positioning Line
Below the 3 benefit blocks, add a centered line:
> "Built for private therapists, student therapists, and growing practices."

Small muted text, similar styling to the existing trust line.

### Files

| File | Change |
|---|---|
| `src/pages/Landing.tsx` | Update default sub-headline, add benefit blocks + positioning line after hero |
| `src/i18n/locales/en/landing.json` | Update `hero.subheadline` |

