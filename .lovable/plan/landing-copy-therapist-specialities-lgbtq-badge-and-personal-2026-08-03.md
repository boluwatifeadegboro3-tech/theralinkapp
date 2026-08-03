# Landing copy, therapist specialities, LGBTQ+ badge, and personalisation fixes

## 1. Client landing page

**How it works** — rewrite so it reads as useful with or without a therapist. New steps:
1. Check in when you need to — a two-minute check in whenever something comes up.
2. Get a plan for today — Theralink turns what you're carrying into a few small, doable steps.
3. See what's changing — patterns, progress and words you can bring to anyone you choose, therapist or not.

Headline stays outcome-led; step 3 no longer assumes a session.

**A look inside** — remove the `FeelingsPreview` section from the client view (delete the component usage and the component file, plus its landing translation keys).

## 2. Therapist specialities and focus areas

- Expand the canonical list in `src/lib/therapistFocusAreas.ts` with missing areas (e.g. panic attacks, social anxiety, phobias, self-harm, suicidal thoughts support, bereavement by suicide, ADHD adults, autistic adults, tics, chronic stress, veterans, refugees & asylum seekers, adoption & fostering, single parenting, IVF, sex & intimacy, porn & compulsive behaviour, screen & gaming, retirement & ageing, carers, students, entrepreneurs, faith transitions, disability, sleep disorders, dissociation, anger in relationships).
- Add a "Add your own" text input + chip list to the therapist onboarding step (`TherapistOnboarding.tsx`), matching the pattern already used in `TherapistSignup.tsx`, so custom entries are stored alongside the presets. Custom entries render as removable chips and save into the same array column.

## 3. LGBTQ+ affirming badge

`lgbtq_affirming` is already captured at signup/onboarding but is never shown anywhere. Add a rainbow-gradient badge that renders when the flag is on:
- Public therapist profile page (header, next to name/credentials)
- Therapist card in Find a Therapist results
- Therapist's own profile view (so they can see what clients see)

The badge uses a rainbow gradient border/pill (added as a token-friendly gradient in the design system, not inline hex in components) with accessible text "LGBTQ+ affirming".

## 4. "How we speak to you" must actually apply everywhere

Tone preferences (`tone_preferences`, `pronouns`, nickname) currently only reach `support-chat` and `generate-daily-reflection`. Wire the shared `_shared/tone.ts` builder into the remaining generators so Today's Focus and Thera always obey the setting:
- `generate-todays-focus`
- `generate-focus-plan`
- `generate-daily-plan`
- `generate-focus-insight`
- `post-checkin-reflection`, `reflect-on-checkin`, `pulse-next-step`, `overwhelm-next-step`, `recommend-regulation`

Each fetches `tone_preferences, pronouns, nickname` with the profile it already loads and appends `buildTonePrompt(profile)` at the end of the system prompt so it overrides earlier style hints. Also make the tone rules stronger for `shorter_replies` and `no_toxic_positivity` (explicit sentence limits, banned phrase list) so the difference is visible.

## 5. Preferred nudge time must work

The setting saves to `profiles.preferred_nudge_time` but nothing reads it — `send-checkin-reminder` fires for everyone on a fixed schedule. Fix:
- Change the reminder function to run hourly and, per user, only send when the user's local hour matches their chosen slot (morning 9, lunchtime 13, evening 19), using their stored timezone; skip anyone set to `off`.
- Keep the existing 23h dedupe guard and the "already checked in today" skip.
- Default users with no preference to morning.
- Update the cron schedule to hourly.

## How Theralink tracks, manages and improves wellbeing (answer to your question)

- **Track** — every check in, reflection, tool use, Pulse response and assessment writes signals. These roll up into `wellbeing_dimensions` (per-dimension score, direction, confidence) and a `user_intelligence_profile` (dominant themes, mood/sleep/stress trends).
- **Manage** — that shared profile drives Today's Focus, Thera's replies, nudges, and the therapist's pre-session digest, so the same understanding shows up everywhere instead of each feature guessing.
- **Improve** — the Progress journey compares then vs now, deterioration logic flags drops (mood down 2+ in 7 days, PHQ-9 up 5+), and outcome tracking measures whether a suggested action actually moved the score, feeding better suggestions next time.

## Technical notes

- Landing: `HowItWorksClient.tsx`, `Landing.tsx`, `FeelingsPreview.tsx` (removed), `src/i18n/locales/*/landing.json` key cleanup across all 15 locales.
- Therapist: `src/lib/therapistFocusAreas.ts`, `TherapistOnboarding.tsx`, `TherapistProfilePage.tsx`, `marketplace/TherapistCard.tsx`, `therapist/TherapistProfileView.tsx`.
- Backend: `_shared/tone.ts` plus the listed edge functions; `send-checkin-reminder` timing logic and its cron entry (a migration updates the schedule).
- No schema changes needed — `preferred_nudge_time`, `tone_preferences`, `pronouns` and `lgbtq_affirming` all already exist.
