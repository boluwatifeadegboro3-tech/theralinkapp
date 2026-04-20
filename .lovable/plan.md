

## Goal
1. Expand the **License Type** dropdown across all therapist forms to cover the full range of mental-health professional credentials (US + UK + EU + Canada + Australia + global).
2. Answer the account question clearly in the response/UI.

## Answer to the account question
Yes — when a therapist starts the application at `/therapist-signup`, **Step 1 creates a real user account** (email + password via Supabase Auth). They:
- Can sign in at `/auth` like any normal user while their application is `pending`.
- Land on `/dashboard` (the standard client dashboard) until approved.
- After approval, the **Therapist Console** (`/therapist`) becomes available, and they keep the same login.
There is **no separate "applicant-only" account** — it's one unified account whose capabilities expand once approved. (No code change needed here unless you want a dedicated "Application Pending" landing screen instead of the client dashboard — say the word and I'll add that.)

## License list — new unified set
Replace the current 9-item US-only list with a comprehensive, regionally grouped list. Same constant in 3 files.

```
— United States —
LMFT — Licensed Marriage and Family Therapist
LCSW — Licensed Clinical Social Worker
LPC  — Licensed Professional Counselor
LPCC — Licensed Professional Clinical Counselor
LMHC — Licensed Mental Health Counselor
LCPC — Licensed Clinical Professional Counselor
LMSW — Licensed Master Social Worker
LCAT — Licensed Creative Arts Therapist
LCDC — Licensed Chemical Dependency Counselor
PhD  — Doctor of Philosophy in Psychology
PsyD — Doctor of Psychology
EdD  — Doctor of Education (Counseling Psychology)
MD   — Psychiatrist (Medical Doctor)
DO   — Psychiatrist (Doctor of Osteopathic Medicine)
PMHNP — Psychiatric Mental Health Nurse Practitioner
BCBA — Board Certified Behavior Analyst

— United Kingdom & Ireland —
BACP Registered / Accredited Counsellor or Psychotherapist
UKCP Registered Psychotherapist
BABCP Accredited CBT Therapist
HCPC Registered Practitioner Psychologist
BPS Chartered Psychologist
NCPS Accredited Counsellor
ACP Registered Child Psychotherapist
IACP Accredited Counsellor / Psychotherapist (Ireland)

— Canada —
RP   — Registered Psychotherapist (Canada)
RSW  — Registered Social Worker (Canada)
RCC  — Registered Clinical Counsellor (Canada)
CCC  — Canadian Certified Counsellor
R.Psych — Registered Psychologist (Canada)

— Australia & New Zealand —
AHPRA Registered Psychologist
PACFA Registered Counsellor / Psychotherapist
ACA Registered Counsellor
NZAC Member Counsellor (New Zealand)

— Europe & International —
EuroPsy Registered Psychologist
Registered Psychotherapist (EU national body)
Registered Clinical Psychologist (other)

— Allied & Adjacent —
Art Therapist (registered)
Music Therapist (registered)
Drama Therapist (registered)
Occupational Therapist — Mental Health (registered)
Pastoral Counselor (certified)
ICF Accredited Coach (PCC / MCC) — non-clinical
Other (please specify in bio)
```

## Files to modify
1. `src/pages/TherapistSignup.tsx` — replace `LICENSE_TYPES` (line 29).
2. `src/components/therapist/TherapistApplicationForm.tsx` — replace `LICENSE_TYPES` (line 36).
3. `src/components/therapist/CredentialSubmissionForm.tsx` — replace `LICENSE_TYPES` (line 11).

To avoid drift, I'll also extract the array into a single shared module: `src/config/therapistLicenseTypes.ts`, and import it in all three files.

## Notes
- Values stored in the DB are the display strings, so existing approved therapists keep their current value. New optional headers (e.g. `— United States —`) will be rendered as **disabled section labels** in the dropdown, never selectable.
- No DB migration needed — `license_type` is a free-text column.
- No i18n changes needed (values are professional credential names, not translated).

