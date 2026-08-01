# Progress that tells a story (plus two bug fixes)

## 1. Two bugs first

**Invite code not recognised.** Onboarding only accepts the old-style invite tokens (32 hex characters) and only calls the legacy accept function. The invites therapists actually send now use a different token format (mixed-case letters, dashes and underscores) stored in a different table, so a valid code always falls through to "Invite link not recognised". Fix: accept both formats, try the current invitation acceptance path first, fall back to the legacy path and the short-code lookup, and only show the error when all of them genuinely fail. Also make the error message actionable ("We couldn't match that code. Check it or ask your therapist to resend.") and, when it succeeds, confirm the therapist by name.

**Evening ritual 404.** The "Prepare for restful sleep / Open evening ritual" card points at `/evening-ritual`, but the real route is `/ritual/evening`. Fix that link and sweep the other suggestion/next-step definitions for any route that doesn't exist in the router, so no suggestion can dead-end.

## 2. Rebuild Progress as a story

Order of the page, top to bottom:

**Your headline** (new, always first)
One personalised sentence chosen from the strongest true signal, e.g. "You've checked in 4 weeks in a row", "Your stress is down 18% this month", "You're settling after hard days faster than when you started". Falls back to a warm first-steps line before there's data.

**Wellbeing score, made meaningful**
Keep 54/100, but lead with movement: "+8 since you joined. You're moving in the right direction." or "Higher than last month." Plain-English note on what the score is made of. Before the first check-in it shows a "your score starts after your first check-in" state rather than a fake number.

**Your trends** (replaces "Steady")
Directional language with arrows: "Mood improving", "Stress reducing", "Reflection becoming more consistent", "Coping skills increasing". Only says "Holding steady" when it genuinely is, and each card explains in one line what changed and over what period.

**Your wellbeing wheel**
Fixed so it communicates: solid line = today, dotted line = when you joined, with a visible legend, readable area labels, a 0-100 ring scale, and a caption naming the areas that grew the most. Tap an area to see its plain-English meaning. Hidden with an explainer until there's enough history to draw two honest lines.

**Who you're becoming** (new)
No numbers. A short compassionate list generated from real behaviour: "You're pausing before reacting more often", "You're asking for help sooner", "You're recovering from difficult days faster". Only lines that the data supports appear.

**What we notice** (upgraded)
Interpretations, not counts: "Your biggest strength: you keep using coping tools even in stressful weeks", "Pattern detected: your mood tends to lift after you write a reflection", and predictive lines like "After three reflections in a row, your stress usually drops". Each states what it's based on.

**Look how far you've come**
Kept and made more prominent, with warmer wording: "23 moments you chose to look after yourself" instead of "You reached for a tool 23 times", "You found the courage to put your thoughts into words" instead of "First reflection".

**Then and now** (redesigned)
The current four-number grid is replaced by labelled comparison rows: each measure names itself, shows then vs now side by side with a direction arrow and a plain sentence ("Mood: 4.1 when you joined → 6.2 now, higher is better"). Every number carries its scale (out of 10) and its meaning, and empty periods say "no check-ins in this period" instead of a dash.

**Milestones and timeline**
Kept, with the same warmer wording pass.

**Removed:** "Bouncing back" as its own section. It's confusing and thinly supported. The one honest part of it (settling faster than before) moves into "Who you're becoming" / the headline insight when the data exists.

**Your Year With Theralink**
A once-a-year story card that only appears after 12 months: days you showed up, reflections written, hard moments moved through, skills learned, wellbeing change, personal milestones.

## 3. Explanations everywhere

Every section gets a small info control with one or two plain sentences: what it measures, where the data comes from, and how to read it. Every section also gets an honest empty state, so the page starts building from the very first check-in instead of showing blanks or misleading zeros.

## Technical notes

- `src/hooks/useJourneyData.ts` gains: score delta vs. baseline and vs. last month, direction-aware trend phrasing, a `headline` insight picker, `becoming` statements, pattern/predictive detection (reflection-to-mood and tool-to-stress sequences over the check-in history), labelled snapshot rows with direction and scale metadata, and per-section `hasData` flags. All derived from existing tables (check_ins, reflections, user_tool_entries, spiral_sessions, wellbeing_dimensions, therapist_clients) — no schema change.
- `src/components/growth/WellbeingWheel.tsx`: legend, ring scale, larger labels, growth caption, mobile-safe sizing.
- `src/pages/Growth.tsx`: re-ordered sections, new headline/becoming/year cards, redesigned "Then and now", info popovers, empty states, "Bouncing back" removed.
- `src/lib/checkin/nextSteps.ts`: route fix and route audit.
- `src/pages/Onboarding.tsx`: multi-format invite acceptance with layered fallbacks and clearer messaging.
