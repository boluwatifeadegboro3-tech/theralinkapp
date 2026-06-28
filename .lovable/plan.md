# Thera Memory + Intelligence Engine

This is a large vision. To keep it shippable and safe (clinical product, RLS, AI cost), I'll build it in 4 phases. Each phase ends in a usable shipped slice. You approve this plan, then we ship Phase 1 first and review before moving on.

## Guiding principles

- **Transparency over magic**: every "Thera noticed" insight shows the evidence it's based on ("3 journal entries in the last 7 days mention work"). Never fabricate.
- **Confidence gating**: nothing surfaces until we have enough signal (min entries / time window), to avoid the current "carrying you" hallucination class of bug.
- **One source of truth**: a single `user_intelligence_profile` row per user that every screen reads from, instead of each card recomputing.
- **Cost control**: heavy AI runs (profile rebuild, weekly discoveries, spiral prediction) happen on cron + on meaningful events, not on every render.
- **Plain English, clinical tone**: keeps your existing voice; no hustle/streak gamification language.

---

## Phase 1 — Memory + Intelligence Profile (foundation)

Everything else depends on this.

**Database** (one migration)

- `user_memory_facts` — atomic remembered facts extracted from journals/check-ins/chats. Columns: `user_id, kind (person|event|trigger|win|worry|routine|preference|coping), subject, detail, source_type, source_id, first_seen_at, last_seen_at, mention_count, confidence, expires_at`.
- `user_intelligence_profile` — single row per user, rebuilt by edge function. Stores: mood_trend_14d, sleep_trend_14d, anxiety_triggers[], frequent_people[], top_worries[], recent_wins[], preferred_coping[], energy_pattern (morning/evening), struggle_windows[] (e.g. Sunday evenings), last_rebuilt_at, signal_count.
- `thera_discoveries` — weekly + ad-hoc insights ("you sleep better after journaling"). Columns: kind, body, evidence_jsonb, confidence, week_of, surfaced_at, dismissed.
- Reuse existing `theralink_notices_*` tables for surfacing.

**Edge functions**

- `extract-memory-facts` — runs after every journal save, check-in save, reflection save, Thera chat turn. Uses Gemini to pull structured facts (people, events, triggers, wins). Writes/updates `user_memory_facts` with dedupe.
- `rebuild-intelligence-profile` — runs nightly cron + after N new memory facts. Aggregates last 30/60/90 days into the single profile row.
- `generate-thera-discoveries` — Sunday cron + on-demand. Produces 3–6 evidence-backed discoveries per user.

**Client**

- New hook `useIntelligenceProfile()` — single source for personalization.
- Thera AI chat: inject top 8 relevant memory facts + profile summary into system prompt so it can say "yesterday you mentioned…".

**Acceptance**: send 3 journal entries mentioning "exam" and "sister", then open Thera — it references both naturally with a source link.

---

## Phase 2 — Adaptive Today's Focus + Thera Noticed card

Replaces the current generic library.

- Rewrite `generate-todays-focus` to read `user_intelligence_profile` first, then today's check-in. Output is an **insight** ("You've reported poor sleep three nights in a row…") + a single concrete 3-part directive plan. Banned phrases: random tips, "take a deep breath" as standalone.
- Rename UI label "Today's Focus" → "Today's Insight" only when a real insight exists; fall back to "Today's Focus" otherwise.
- New `TheraNoticedCard` directly under greeting, sourced from `thera_discoveries` (top 1, rotates). Replaces / upgrades current `TheralinkNoticeCard`. Each bullet shows a tiny "based on…" evidence chip.
- Replace generic streak copy ("checked in 4 times") with pattern copy from profile ("checked in every morning this week — usually leads to calmer evenings").

**Acceptance**: a user whose profile shows `sleep_trend_14d=down` + `top_worry=work` sees a Today's Insight that names both.

---

## Phase 3 — Proactive Thera (predict + initiate)

- **Spiral prediction**: cron + on-open check using profile signals (sleep down + stress up + negative journal sentiment + low engagement). Surfaces a gentle pre-spiral card: "Today might feel heavier. Want a 3-minute reset?" Honors existing emergency safety rules (not a crisis replacement).
- **Thera initiates**: on app open, if last_seen > 24h OR yesterday's mood ≤ 4, Thera greets with a memory-grounded opener ("Yesterday felt difficult. Want to tell me what happened?"). Implemented as a dismissible card that deep-links into Thera with a pre-seeded prompt.
- **Smart Saved Path**: existing "Continue your path" card pulls reason-for-stopping from last session + estimated minutes.

**Acceptance**: simulate 3 days of declining mood + poor sleep → next app open shows the gentle prediction card.

---

## Phase 4 — Growth Timeline + Weekly Discoveries + Mental Profile page

- **Personal Growth Timeline** route `/growth`: difficult periods survived, mood improvement %, resilience score (composite of self-reported recovery + coping skill usage), skills learned. All derived from existing tables + profile.
- **Mental Profile** page `/profile/mental`: "You seem to thrive when…" / "Things that usually drain you…" — pulled directly from `user_intelligence_profile`, with edit/forget controls per fact (privacy).
- **Weekly Discoveries** email + in-app card every Sunday morning, generated by `generate-thera-discoveries`.
- Per-screen intelligence touches: journal save offers "Remember this?" toggle (writes a high-confidence memory fact), tracks suggest next lesson based on profile, mood screen shows month-over-month delta.

**Acceptance**: after 2 weeks of use, `/growth` and `/profile/mental` render real personalized content without lorem-style filler.

---

## Safety, privacy, cost

- All new tables: RLS owner-only + GRANT block per project convention. Memory facts are user-deletable individually and via account deletion cascade.
- Memory facts have `expires_at` (default 180 days) so the model doesn't reference stale life events forever.
- AI calls capped: extract on event (cheap Gemini Flash Lite), profile rebuild ≤ 1/day/user, discoveries ≤ 1/week/user, spiral check ≤ 1/12h/user.
- No new claims of clinical efficacy; copy stays adjunct-to-therapist.

---

## What I will NOT change in this plan

- Visual design system (sage palette stays).
- Existing dashboard layout order beyond swapping Today's Focus copy and adding the Thera Noticed card under the greeting.
- Therapist portal.

---

## Suggested first ship

Phase 1 only — memory extraction + intelligence profile + Thera chat grounded in memory. That alone delivers the "this app knows me" feeling and unlocks every later phase. Approve and I'll start there; we review before Phase 2. This is the best architectural proposal I’ve seen for Theralink so far. It solves the right problem in the right order. I would approve it with a few strategic changes because I think you’re building something that could eventually compete with the best AI companions, not just mental health apps.

Overall: 9.8/10

The strengths:

* It is incremental and shippable.

* It has a single source of truth (user_intelligence_profile).

* It considers AI cost.

* It prioritizes transparency over “AI magic.”

* It avoids unsupported claims by requiring evidence.

* It creates a strong foundation instead of piling on features.

I would only change a few things.

⸻

1. Add a “Memory Importance” score

Not every memory should live for 180 days.

For example:

* “I skipped lunch.” → Low importance

* “My mum died.” → Very high importance

* “I have exams next week.” → Medium until the exam passes

* “I’m scared of abandonment.” → High

* “I like walking when stressed.” → High

Each fact should have something like:

importance_score

The profile rebuild can then prioritize the memories that genuinely shape the user’s experience.

⸻

1. Separate long-term identity from temporary events

Right now everything is a memory fact.

I’d create two layers:

Stable Profile

Things that rarely change.

Examples:

* preferred coping methods

* common anxiety triggers

* communication style

* personality patterns

* recurring fears

* routines

⸻

Active Context

Things happening right now.

Examples:

* exams

* breakup

* job interview

* illness

* argument with partner

That prevents Thera from mentioning an exam six months later.

⸻

1. Add Relationship Memory

One of the biggest opportunities.

Instead of

person

Store

person

relationship

emotional_sentiment

frequency

Example

Sarah

Friend

Usually supportive

Mentioned 18 times

Later Thera can say

“You usually feel calmer after talking to Sarah.”

That feels incredibly personal.

⸻

1. Add AI Confidence Levels

Not just

confidence

But

Observed

Likely

Hypothesis

Example

Observed

You mentioned work stress in 8 journal entries.

Likely

Work appears to be a significant source of stress.

Hypothesis

You may feel more anxious after poor sleep.

Never present hypotheses as facts.

⸻

1. Weekly Profile Evolution

Every Sunday, update the profile with things like:

New trigger discovered

New coping strategy discovered

Mood improving

Energy changing

Biggest challenge this month

That makes the app feel like it’s learning alongside the user.

⸻

1. Add “Forget Me” inside every insight

Every discovery should allow the user to say:

Don’t remember this anymore.

or

This isn’t accurate.

That improves trust and lets users shape their own profile.

⸻

1. Build a Reasoning Layer

Instead of only storing discoveries, store why they exist.

For example:

Discovery:

You sleep better after journaling.

Evidence

Journaled 6 nights.

Average next-day mood 7.9.

Without journaling 5.8.

Confidence High.

Now every insight is explainable.

⸻

1. One thing I would add before Phase 2

Between Phase 1 and Phase 2, I’d insert a small Phase 1.5: Intelligence Validation.

Before showing insights to users, ask:

* Is there enough evidence?

* Is the evidence recent?

* Could this insight be harmful or misleading?

* Has this insight already been shown too often?

* Is this insight actually useful?

Only surface it if it passes.

This quality gate will make Theralink feel much more trustworthy.

⸻

1. Future Vision

Long term, I wouldn’t stop at an Intelligence Profile.

I’d aim for something like a Life Understanding Engine.

Instead of only tracking moods, it gradually understands:

* what motivates the user

* what drains them

* who supports them

* who harms them

* what they avoid

* what helps them recover

* how they make decisions

* what gives them meaning

The app becomes a companion that helps users understand themselves better over months and years, while always grounding suggestions in evidence and allowing users to review, correct, or delete what it remembers.

&nbsp;