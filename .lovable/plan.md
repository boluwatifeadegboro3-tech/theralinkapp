
## Three-Part Plan

### What the user wants:
1. **Dynamic questionnaire** — "What brings you here?" questions differ based on who the user is (therapist vs client), and selecting "I'm a therapist" routes to the therapist application flow instead of normal signup.
2. **Welcome email** — Already implemented (send-welcome-email edge function exists, triggered in Auth.tsx). This is done.
3. **Updated re-engagement reminder email** — Improve the HTML/copy of `supabase/functions/send-reengagement-email/index.ts` to match the Theralink brand style.

---

## Part 1 — Dynamic Questionnaire by User Type

### Current flow
All users see the same 4 questions regardless of their answer to Q1 (intent). A therapist sees client-focused goal options like "Personal mental wellness support" which don't apply to them.

### New flow
After Q1 (intent), branch:

**Therapist / Clinician / Coach / Organisation path** → show therapist-specific questions:
- Q2: "What are you hoping Theralink helps with?" → therapist-specific options (session prep, client engagement, group work, etc.)
- Q3: "How do you primarily work?" → practice type options
- Q4: "Anything you'd like us to know?" → open text

**Client / Exploring path** → show client-specific questions:
- Q2: "What brings you to Theralink?" → client-specific options (anxiety, depression, stress, relationships, etc.)
- Q3: "What kind of support are you looking for?" → individual therapy, self-guided tools, peer support, etc.
- Q4: "Anything you'd like us to know?" → open text

**When "I'm a therapist or clinician" is selected AND the user clicks Continue** → after saving responses to localStorage, redirect to `/become-therapist` instead of `/auth?mode=signup`.

### Files to change:
| File | Change |
|---|---|
| `src/config/questionnaireConfig.ts` | Add `CLIENT_QUESTIONS` array and `THERAPIST_QUESTIONS` array. Keep existing `QUESTIONNAIRE_QUESTIONS` as default. Add therapist intent values constant. |
| `src/components/onboarding/PreSignupQuestionnaire.tsx` | Detect selected intent after Q1. Use appropriate question set for subsequent steps. On "therapist/clinician" selection → redirect to `/become-therapist` after Q1. |
| `src/pages/PreAuthQuestionnaire.tsx` | Update `handleQuestionnaireComplete` to check intent and redirect therapists to `/become-therapist`. |

### Therapist redirect logic
When the user selects `therapist` or `counsellor` on Q1 and clicks Continue, the flow should:
1. Save the partial responses to localStorage
2. Navigate to `/become-therapist` (the existing therapist application page)

This is cleaner than duplicating a signup form — `/become-therapist` already handles the full therapist application. The navigation happens in `PreAuthQuestionnaire.tsx`.

---

## Part 2 — Welcome Email

Already implemented — `supabase/functions/send-welcome-email/index.ts` exists and is invoked in `Auth.tsx` after signup. No changes needed.

---

## Part 3 — Updated Re-engagement Reminder Email

### Current issues with `send-reengagement-email/index.ts`:
- Plain/simple HTML, inconsistent with the styled welcome email
- No branded header structure
- No feature highlights
- Misses the warm Theralink brand tone

### Updated email will match the welcome email's HTML structure:
- Same purple header (`#7c5cbf`) with Theralink branding
- Warm, personal re-engagement copy
- Feature reminder section (mood check-ins, Thera chat, guided tracks)
- CTA button: "Come back to Theralink →"
- Unsubscribe link retained at the bottom

---

## Summary of file changes

| File | What changes |
|---|---|
| `src/config/questionnaireConfig.ts` | Add `THERAPIST_QUESTIONS`, `CLIENT_QUESTIONS`, and `THERAPIST_INTENTS` constant |
| `src/components/onboarding/PreSignupQuestionnaire.tsx` | Branch question set by detected intent; pass intent detection up |
| `src/pages/PreAuthQuestionnaire.tsx` | Route therapist intents to `/become-therapist` |
| `supabase/functions/send-reengagement-email/index.ts` | Rebrand the HTML email to match the welcome email style |
