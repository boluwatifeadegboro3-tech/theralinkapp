# Fresh, relevant Today's Focus + new landing hero copy

## 1. "Update today's focus" gives a genuinely new, matching plan

Today, refreshing re-runs the same selection with only a soft novelty penalty, so
repeated or off-topic steps can come back.

Changes in `generate-focus-plan`:
- On a forced refresh, read today's existing rows first and hard-exclude those
  `action_id`s from the candidate pool, so no step repeats the plan just shown.
  Also hard-exclude anything shown in the last 3 days; the 14-day list stays a
  soft penalty. If a slot's pool empties, relax back one level at a time rather
  than returning a short plan.
- Improve matching: feed today's check-in feeling tags (not just profile
  "Carrying" tags and free text) into concern extraction, and apply a relevance
  floor — a chosen action must share at least one trigger or category with its
  concern; if none qualifies, fall back to a grounding/coping action rather
  than an unrelated library item.
- Keep the plan title/summary aligned with the concerns actually addressed.

## 2. Carrying tags never trigger crisis content

- Immediate-safety steps ("get somewhere safe", "call emergency services") run
  only when there is an explicit current-danger signal: the `not_safe_now` flag,
  or clear active-threat language in today's check-in text. Past-tense or
  historical disclosures do not qualify.
- Carrying tags are excluded from risk detection entirely and are capped at
  severity 3, producing grounding, journaling tied to the tag, and a nudge to
  reach out to a therapist or trusted person.
- A compact crisis-support link stays visible on the Today's Focus card in every
  mode, so urgent help is never gated behind this logic.

## 3. Landing hero copy to match the images

Client view (`EditorialHero.tsx`):
- Heading above toggle: "What brings you to Theralink?" (client tab labelled
  "I want to improve my wellbeing")
- Headline: "Understand your mental **wellbeing**."
- Subline: "Track how you're feeling, understand what affects your wellbeing,
  and take meaningful steps towards feeling better."
- CTA: "Start my wellbeing journey →", secondary link "Find professional
  support", then "Already have an account? Sign in"
- Notes: "Theralink is private to you." / "It's free · No credit card ·
  Available worldwide"

Therapist view:
- Headline: "**Support** your clients. **Simplify** your practice. **Grow** your
  reach."
- Subline: "Stay connected with your clients between sessions, reduce admin, and
  make it easier for new clients to find you."
- CTA: "Create your therapist account →", "Already have an account? Sign in"
- Notes: "Theralink is private and secure." / "Free to start · No credit card ·
  Open to therapists worldwide"

## Technical notes

- Files: `supabase/functions/generate-focus-plan/index.ts`,
  `src/components/dashboard/YourPathTodayCard.tsx`,
  `src/components/landing/editorial/EditorialHero.tsx`.
- No database migration required; selection and exclusion logic is in the edge
  function only.
- Edge function redeployed and verified with a forced refresh returning a plan
  with no overlapping `action_id`s.
