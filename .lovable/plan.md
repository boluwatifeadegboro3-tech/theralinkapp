

## Goal
On the pre-signup questionnaire, make the therapist version of Q2 ("What brings you to Theralink"), Q3 ("What kind of support…"), and Q4 ("Anything you'd like us to know") visibly distinct and clearly therapist-oriented — different from the client-facing wording.

## Current state
The code already swaps to `THERAPIST_QUESTIONS` after the user picks a therapist intent in Q1. But the wording of Q2/Q3/Q4 isn't distinctly professional enough, so therapists may feel they're answering client questions.

## Changes (single file: `src/config/questionnaireConfig.ts`)

Rewrite `THERAPIST_QUESTIONS` so each step is unmistakably for a clinician:

**Q2 — "What describes your practice today?"** (multi-select)
- Independent / private practice
- Part of a clinic or group practice
- Early career — building my caseload
- Established — looking to grow or modernise
- Running group or workshop programs
- Exploring tools for my clients

**Q3 — "What would Theralink ideally do for your practice?"** (single-select)
- Save me time on session prep & notes
- Give clients structured support between sessions
- Help me track client progress with clinical data
- Bring me new client referrals via the marketplace
- Help me run group/circle programs
- Just exploring — I'm not sure yet

**Q4 — Open context** (kept, but reword placeholder)
- Question text: *"Anything about your practice we should know?"*
- Placeholder: *"Optional — your modality, client focus, or what you're hoping to improve."*

Client questions remain unchanged.

## Files to modify
- `src/config/questionnaireConfig.ts` — rewrite the three therapist question objects only.

## Notes
- Logic, routing, and the existing therapist→`/become-therapist` redirect already work; no component changes needed.
- No i18n keys to update (these strings live directly in the config).

