# Theralink: simplify, personalise, and make progress real

A single pass across check-in, Today's Focus, Toolkit, Library, Progress, History, Find a Therapist and the tours. Below is what I will add, change and remove — approve and I'll build it.

## 1. Remove (clutter that confuses)

- "Talk through something specific" option after a check-in.
- Toolkit tabs "Use now" and "Practise again" — replaced by one Toolkit page with two clearly labelled sections.
- Guided Tracks "Not sure where to start? Take our guide" multi-step quiz — replaced by one free-text box.
- Progress: the wellbeing wheel, weekly feedback strip, "current focus" chip list duplication, and any section with no user data behind it.
- Any leftover generic template sentences in Progress and History ("A few more check-ins will…" style filler stays only as a genuine empty state, once).

## 2. Guided Tracks entry

Replace the guide with a single prompt: "Tell us what you're going through right now." The person writes freely; AI reads it and returns the one or two tracks that fit, with a plain sentence saying why. Nothing else on that step.

## 3. Check-in — a conversation that checks on you

- Thera checks in based on what the person is actually carrying (their focus areas, recent entries, time of day), not a fixed script.
- Everything written or selected is broken into named concerns; none are dropped.
- Records what they feel, then closes with steps that help — real-life and in-app, each with why it fits and how long it takes.
- No score language, no diagnostic wording.

## 4. Today's Focus — smart, time-aware, covers everything

- Actions are generated from all current focus areas plus what the last check-ins said — if someone selects three focus areas, every one gets at least one action.
- Each action carries a realistic duration and is matched to the time of day and lifestyle signals (energy, sleep, how busy the day reads).
- The 4-action cap is removed: show the first four, then a "Show more" control revealing the rest.
- Updating focus areas updates the actions immediately.

## 5. Toolkit — one place, obvious choices

- One page called Toolkit with two clearly separated sections: **Exercises** (one-off tools for a moment) and **Skills** (things you practise repeatedly). Same card style, same search.
- "Help me find something" becomes a single text box that returns only matching evidence-based exercises — no categories, no quiz, no unrelated suggestions.
- Library gets the same treatment: describe what you're looking for, get the right reads.

## 6. No scroll-to-top problem

Every screen opens at the top. Going back returns to the exact position you left. Applied across Toolkit, Library, Tracks, Progress, History, check-in and therapist screens.

## 7. Find a Therapist — full professional profile

Each therapist's public profile shows everything they completed in their professional profile: how I work, specialties and focus areas, modalities, languages, session formats, fees, availability, who they work with, what to expect, years of experience and reviews. Any field they filled in is visible; empty ones are hidden rather than shown as blanks.

## 8. Check-in history — the full record

Each check-in entry opens as a readable record: what Theralink asked, what the person wrote or selected, what was concluded, and the steps that were suggested and which were completed and how they felt after. Journal, reflection and evening ritual keep their own distinct readers.

## 9. Progress — specific to the person

Rebuilt around what their own conversations show:

- **How you've been** — a plain sentence plus the coloured day rhythm (green steady, amber mixed, red harder, grey saved activity).
- **What's changing** — written from their own words and entries, naming the thing that changed and over what period, not a template.
- **Patterns recognised** — feelings, situations and body signals pulled out of what they wrote, with how often and when they tend to show up.
- **What helps you** — only actions they marked helpful, with their own feedback quoted back.
- **Your journey** — one timeline of everything saved.
- Everything else removed. Where there genuinely isn't enough data yet, it says so once, plainly.

## 10. Role-based tours

Two short guided tours that tell the person what to do next for their role:

- **Client:** set your focus areas → do your first check-in → try a Today's Focus action → find something in the Toolkit → see your Progress.
- **Therapist:** complete your professional profile → review client requests → your clients → sessions → get listed in Find a Therapist.

Each step opens the real screen, is marked complete when the task is actually done, and the tour is shown once with a replay option in settings.

## Technical notes

- Extends the existing `converse-checkin`, `personalize-checkin-next-steps` and `generate-focus-plan` functions and the `check_ins` / `check_in_dimensions` / `action_completions` / `focus_recommendations` tables — no parallel system.
- New: a track-matching path on the existing recommendation function for the Guided Tracks free-text entry; a shared recommendation intake used by Toolkit, Library and Tracks.
- Marketplace therapist payload widened (`get_marketplace_therapists` / `get_discoverable_therapists`) to return the full public profile field set.
- Progress observations computed from stored rows only; nothing invented.
- Scroll behaviour centralised in the existing scroll-restoration hook rather than per-page `scrollTo` calls.
- Model for all AI calls stays `openai/gpt-6-astra` via the gateway.
