# Make Today's Focus carry-driven, and add Theralink Notices

## The problem

Right now `YourPathTodayCard` derives its theme from focus areas, with generic step copy ("2-minute grounding", "Reflection", "Wind down") that doesn't change based on what the user is actually carrying or how they feel today. The user wants:

1. **Carrying** (long-term life context) to be the primary driver, focus areas the secondary layer.
2. **Today's Focus** to combine carrying + today's mood + recent check-ins + time of day into a genuinely different plan each day.
3. A **proactive** layer — Theralink Notices — that surfaces patterns instead of waiting for taps.

## What changes

### 1. Rename and rewire the model

- In State A of `YourPathTodayCard`, change the header from "What's on your mind today?" to **"What are you carrying right now?"** with sub-copy: "This is the bigger context behind how you've been feeling. Update it whenever life changes — not every day."
- Persist the selected chips + free-text into a dedicated field `profiles.carrying` (text[] + `carrying_custom` text + `carrying_updated_at` timestamp). Focus areas (`profiles.life_experiences`) stay as the secondary internal mapping.
- Add a "What you're carrying" summary chip-row at the top of the State C card with the pencil "Update" affordance already in the design.

### 2. Today's Focus generator (`useYourPathToday` rewrite)

Replace the current static `resolveFocusJourney` lookup with a generator that takes:

```
{ carrying[], todayMood, todayStress, todayTags[], last7Check-ins, hour }
→ { theme, morning, midday, evening }
```

Mapping table lives in `src/lib/yourPathLibrary.ts` — one entry per carrying tag, each with mood-bucket variants (low / overwhelmed / angry / flat / steady). Examples:

```
burnout + low energy   → "Rest without guilt"
  Morning: 2-minute check-in (no stretching, no pressure)
  Midday: Energy audit — what's draining, what's restoring
  Evening: Permission to switch off

grief + overwhelmed    → "Making space for your feelings"
  Morning: Name what you're feeling
  Midday: Memory reflection
  Evening: Gentle self-care

relationship + angry   → "Respond instead of react"
  Morning: Pause before texting
  Midday: Identify what you need
  Evening: Journal before bed
```

Fallbacks when carrying is empty (use mood only) and when mood is missing (use carrying only).

Each step still deep-links to the right surface (`/skills/...`, `/journal?prompt=...`, `/ritual/evening`) but the **title, subtitle, and prompt are different each day** based on the inputs above.

### 3. Theralink Notices (new proactive layer)

New component `TheralinkNoticeCard` mounted on the dashboard **between** `YourPathTodayCard` and `HeroGreeting`. Shows at most one notice at a time; dismissible; reappears when a new pattern is detected.

New hook `useTheralinkNotices` that derives notices from existing data — no new tables for the patterns themselves, just a `theralink_notices_dismissed` table to track what the user has seen/dismissed:

```sql
create table public.theralink_notices_dismissed (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  notice_key text not null,           -- e.g. 'missed-3-days', 'rising-stress-week'
  dismissed_at timestamptz not null default now(),
  unique (user_id, notice_key)
);
```

With the standard public-schema grants + RLS (`auth.uid() = user_id`).

Notice rules (v1, derived client-side from data already loaded):

- **Missed check-ins** — no check-in in 3+ days → "We haven't seen you for a few days. No pressure — how are you doing today?"
- **Rising stress** — stress ≥ 7 on 3+ days in last 7 → "You've reported high stress three times this week. Want to spend two minutes grounding?"
- **Recurring tag** — same feeling tag in 4+ of last 10 check-ins → "'{tag}' has come up a lot this week. Want to journal about it?"
- **Positive streak** — 14+ day check-in streak AND avg mood up vs prior 14 → "You've been checking in consistently for two weeks. Your mood has gradually improved. That's meaningful."
- **Pre-session** — therapy session in next 24h → "You have therapy tomorrow. Want to reflect on what you'd like to discuss?"
- **Post-session** — session ended in last 24h, no journal since → "How did today's session go? Anything to capture while it's fresh?"

Each notice is a soft-toned card (same minimal clinical style as Path Today) with: header "I've noticed something…", body text, a single primary CTA that deep-links to the relevant surface, and a "Not now" dismiss.

### 4. Conversational openers (small, scoped pass)

Two targeted copy changes — no new architecture:

- Journal blank state (`JournalNewEntry.tsx`): replace "Start writing…" with rotating openers seeded from the user's most recent check-in tag or carrying tag, e.g. "What's taking up the most space in your mind right now?" / "You mentioned {tag} yesterday — anything shift since then?"
- Check-in welcome line: if yesterday's mood ≤ 4, open with "Yesterday felt heavy. Has anything changed since then?"

The fuller "AI companion that remembers, notices, and gently checks in" arc is acknowledged as the long-term direction but out of scope for this pass — Theralink Notices is the v1 of it.

## Technical notes

- New migration: add `profiles.carrying` (text[] default '{}'), `profiles.carrying_custom` (text), `profiles.carrying_updated_at` (timestamptz). Create `theralink_notices_dismissed` with grants + RLS.
- Rewrite `src/components/dashboard/YourPathTodayCard.tsx` to read/write `carrying` instead of `life_experiences` for the user-facing label, and to call the new generator. Keep writing `life_experiences` as the internal mapping so existing personalization downstream still works.
- New file `src/hooks/useTheralinkNotices.ts` — pure derivation over `check_ins`, `journal_entries`, `video_sessions`, plus a fetch of `theralink_notices_dismissed`.
- New file `src/components/dashboard/TheralinkNoticeCard.tsx`.
- Extend `src/lib/yourPathLibrary.ts` with the carrying × mood matrix and helper `buildTodaysPath({ carrying, mood, stress, tags, hour })`.
- `src/pages/Dashboard.tsx`: mount `TheralinkNoticeCard` between `YourPathTodayCard` and `HeroGreeting`.
- `JournalNewEntry.tsx` + check-in welcome: small copy changes only, no logic refactor.

## Out of scope

- Therapist-side "Sarah has mentioned sleep difficulties…" insight rewrites (acknowledged; separate pass).
- A full conversational AI companion (Theralink Notices is the v1 surface for that vision).
- Peer Circles and demo client work (already addressed earlier). **1. Rename “Carrying” to “Life Context” internally**
  “What are you carrying right now?” is an excellent question for users.
  But I wouldn’t call the database field carrying.
  Instead:
  - Database: life_context
  - UI: “What are you carrying right now?”
  That gives you flexibility if you ever expand beyond the current concept.
  &nbsp;
  **2. Don’t make Today’s Focus entirely AI-generated**
  I would split it like this:
  **40% predictable**
  - Morning
  - Midday
  - Evening
  People like routine.
  **60% adaptive**
  - The theme
  - Activities
  - Prompts
  - Tone
  This keeps the experience familiar while still feeling personal.
  &nbsp;
  **3. Add a confidence threshold to Theralink Notices**
  This is the biggest thing missing.
  If Theralink notices patterns too often, users will stop trusting it.
  Instead of:
  Work has come up a lot.
  Say it only when you’re confident.
  For example:
  - Mentioned in at least 5 entries.
  - Mood has changed significantly.
  - Pattern persisted for at least a week.
  Fewer, higher-quality notices will feel much more meaningful.
  &nbsp;
  **4. Add positive notices**
  Right now, most notices are about problems.
  That’s not enough.
  Examples:
  **I’ve noticed something…**
  You seem to feel calmer after journaling. It might be worth keeping that habit.
  or
  You’ve been sleeping better this week, and your mood has improved too.
  These help users recognize progress, not just struggle.
  &nbsp;
  **5. Create a Memory Engine**
  This is the one thing I’d add that isn’t in the plan.
  Theralink should remember important things users tell it.
  Examples:
  “My exams are next Friday.”
  Three days later:
  You mentioned your exams are coming up. How are you feeling about them now?
  or:
  Last month you said you wanted to be kinder to yourself. How has that been going?
  This isn’t just detecting patterns. It’s remembering what matters.
  That would make Theralink feel genuinely different from a generic AI chat.
  &nbsp;
  **6. Therapists need proactive insights too**
  You’ve already marked this as out of scope, which is fine.
  But I think it should be one of the next major milestones.
  Imagine a therapist logging in and seeing:
  **I’ve noticed something…**
  Sarah’s stress has risen steadily for the past 10 days.
  or
  James has stopped checking in after previously being very consistent.
  That’s incredibly valuable.