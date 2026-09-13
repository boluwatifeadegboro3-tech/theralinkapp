# Rename the crisis heading on the dashboard

The dashboard shows an eyebrow heading "If you're in crisis" directly above the "I'm Spiraling" button. Change it to **"Spiraling?"** — the wording you chose.

## Change

- `src/pages/Dashboard.tsx` (line ~280): replace the eyebrow text "If you're in crisis" with "Spiraling?" — same position, styling, and the button below it stay untouched.

## Out of scope

- The "I'm Spiraling" button itself and everywhere else the phrase "if you're in crisis" appears (policy pages, support pages, chat disclaimers) — those stay as they are.
