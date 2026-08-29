# Today's Focus: steps that actually match what you're carrying

## What's wrong

You're carrying "PTSD for sexual assault", but the plan came back with cold water
on your wrists and a walk without headphones — each labelled "for ptsd for sexual
assault", and one explanation written about "her" instead of you.

Confirmed cause: the action library has 50 actions and **not a single one is
tagged for trauma** (no `trauma` trigger, no trauma category). So when the plan
tries to match a trauma concern, nothing qualifies, it silently falls back to any
generic grounding action, and then still stamps the concern label onto it. The
label is what makes it feel wrong — the step was never chosen for that concern.

## Fix

**1. Give trauma real content (database migration)**
Add a set of trauma-informed actions to the action library tagged `trauma` /
`flashback` / `dissociation`, written for post-traumatic distress rather than
general stress: orienting to the present room, containment/"put it in a box"
exercises, a safe-place visual, paced breathing for hyperarousal, a boundary-safe
journaling prompt about what felt manageable today, and a nudge to bring it to a
therapist or trusted person. Same shape as existing rows (title, body, category,
triggers, time bands, route). Reversible — the migration only inserts rows, with
a matching delete for rollback.

**2. Stop mislabelling fallback steps**
Only attach the concern label ("for ptsd for sexual assault") to a step that
genuinely matched that concern's triggers or category. When the plan falls back
to a general steadying action, show it without a concern chip and explain it as a
general step, so nothing claims a link it doesn't have.

**3. Explanations addressed to you**
Reason writing currently drifts into third person. Require second person ("you"/
"your"), no third-person pronouns, and no restating the diagnosis label back at
you. Any reason containing a third-person pronoun gets discarded in favour of the
plain fallback sentence.

**4. Refresh gives a different, still-relevant plan**
Hard exclusion of the plan you just saw stays. With trauma actions now in the
library, the refresh pool for a trauma concern has enough distinct, relevant
options that a second plan can differ without dropping back to unrelated items.

## Unchanged

Carrying tags still never trigger acute-crisis steps on their own, and the urgent
help link stays visible on the card in every mode.

## Technical notes

- Migration: insert trauma-tagged rows into `focus_action_library`.
- `supabase/functions/generate-focus-plan/index.ts`: track whether a slot's
  action was a true concern match vs a fallback, persist `concern` only for true
  matches, tighten the `writeReasons` prompt plus post-validation.
- Redeploy `generate-focus-plan` and verify a forced refresh returns
  trauma-relevant, non-overlapping actions.
