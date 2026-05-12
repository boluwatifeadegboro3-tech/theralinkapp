
# TheraLink — Heartbeat, Life-Experience, and Therapist Intelligence

Four phases, shipped sequentially. Each phase ends in a usable state — you can stop at any point and the app still works.

---

## Phase 1 — The Check-in as a Moment (not a form)

Rebuild `CheckIn.tsx` around the principle: one open question first, structure second, everything optional.

### Flow

```text
Step 1  →  "How are you right now?"           [open text, no placeholder anchoring categories]
            (skip / continue)
Step 2  →  Soft mood gradient                 [horizontal gradient slider, no 1-10 numbers
                                               surfaced; emotion-word emerges on drag]
Step 3  →  "What's been heaviest today?"      [single optional prompt — adaptive, see below]
Step 4  →  "What's quietly helped?"           [optional]
Step 5  →  Quiet streak ribbon                 ["You've checked in 4 times this week" —
                                               muted text, no badge, no confetti]
```

A persistent "I'm done" button at every step submits whatever has been entered. One sentence + one tap is a valid check-in.

### Adaptive prompt engine

A small client-side resolver picks the Step 3 prompt by combining:
- Time of day (morning / afternoon / evening / late-night)
- Time-to-next-session (if a session is scheduled within 6 hours)
- Days since last check-in (≥7 triggers a "what's been going on lately?" variant)
- Active life-experience categories (from Phase 3 — until then, generic fallback)
- Recent mood trend (worsening / improving / flat) from the last 7 check-ins

Prompts live in a single `src/lib/checkin/adaptivePrompts.ts` registry — easy to tune.

### "Just put this down" mode

Top-right of CheckIn: a subtle link **"I just need to put this down →"**. Opens a fullscreen blank space with a single autofocus textarea. No mood scale, no prompts, no save button visible until the user starts typing. Saved as a check-in with `mode = 'dump'` and no structured fields — counts for the streak.

### Quiet streak

Replaces gamified streak UI. Shown as a single muted line at the end of submit ("You've checked in 4 times this week. That's enough."). No badges, no notifications, no warnings if the streak breaks.

### DB

Migration on `check_ins`:
- `mode` text default `'guided'` (`'guided' | 'dump' | 'voice'` reserved for later)
- `free_text` text (the open Step 1 answer)
- `prompt_id` text (which adaptive prompt was shown — for analytics + therapist digest)
- `prompt_response` text
- `helped_response` text

---

## Phase 2 — Between-Sessions Intelligence (client side)

### 2a. Adaptive home screen

`Dashboard.tsx` becomes context-aware. A single hero card at the top picks ONE of these states based on time + recent activity, no user input required:

| Trigger | Hero card |
|---|---|
| Morning, no check-in today | "Setting an intention for today?" → opens CheckIn |
| Late evening | "Winding down? One word for today." → mini one-field check-in |
| 3+ check-ins flagged worsening in 7 days | "I'm Spiraling" surfaced as the hero (instead of float) |
| Stable/positive trend | "Reflect on this week" → opens Reflections |
| Default | Open check-in CTA |

Other cards stay below; the change is the **lead**, not the structure.

### 2b. Companions library (replaces "tools as worksheets" framing)

A new `src/pages/Companions.tsx` route + content store. Three formats:
- **Audio companions** — short therapist-voiced meditations (storage bucket `companion-audio`, public-read)
- **Two-minute videos** — grounding/breath (storage bucket `companion-video`)
- **"Things to read when…"** — markdown library: can't sleep, after a panic attack, friendship ended, can't get out of bed, anniversary of loss, etc.

Tracks library stays (it's curriculum); companions are the on-demand layer. Both surface together on `/tools`, filtered by active life-experience categories from Phase 3.

### 2c. Memory of progress

New `src/pages/Memory.tsx` (visible from Profile, also auto-surfaced after ~30 days of data). One screen, scrollable, narrative:

```text
You've checked in 47 times.
Two months ago, the feeling that came up most was anxious.
This month it's tired.
You first mentioned Sam on March 14. You've mentioned them 6 times since.
Three months ago you said you wanted to feel less alone.
You've mentioned a new friend twice this month.
```

Powered by `generate-memory-narrative` edge function (Lovable AI, Gemini 3 Flash). Cached for 24h per user. Runs over `check_ins.free_text` + `prompt_response` with entity/theme extraction.

### 2d. The gentle ritual

A single optional element on Dashboard: **"Three breaths before you start your day"** in the morning, **"One word for today"** at night. No notifications. No streak. Just there when the app is opened. Dismissible per-day with a tap.

### 2e. "I'm Spiraling" → three options

Upgrade `EmergencyCalm.tsx` entry modal to show three paths:

1. **I just need to ground myself** → 90-second looping grounding exercise (existing 5-4-3-2-1 flow, redesigned to auto-loop)
2. **I need to talk to someone** → one-tap Samaritans / Shout / 999 (existing GetHelp page surfaced as modal)
3. **I need my therapist to know** → writes a `safeguarding_flags` row visible on the therapist's Risk Dashboard (Phase 4), respecting `allow_client_messaging` and quiet-mode settings; falls back to queueing on the next session digest if therapist messaging is off

---

## Phase 3 — Life-Experience Categories

Replace anxiety/depression-shaped onboarding with the eight life-experience groups. **Full integration**: categories drive check-in prompts, the companions/tracks library filter, and how the therapist digest is framed.

### Taxonomy (stored in `life_experience_categories` seed table)

Eight groups, each with the experience-level items from your message:

```text
daily_life_and_self        — stress that won't switch off, sleep stopped working, feeling stuck/numb,
                             not feeling like yourself, burnout, anger you don't know what to do with
relationships              — friendship ended/fading, unsure about a partner, breakup/divorce,
                             being newly single, conflict with family, caring for someone struggling
loss_and_change            — grief recent or old, miscarriage/pregnancy loss, a diagnosis (yours
                             or someone you love), parent ageing/dying, friend who passed, leaving home
identity_and_meaning       — questioning sexuality/gender, faith crisis or shift, lost about what to do
                             with your life, imposter syndrome, body image, coming to terms with your past
work_and_money             — toxic workplace, job loss/career change, money stress, feeling trapped in work
trauma_and_past            — childhood that still affects you, a specific event that hasn't healed,
                             patterns you keep repeating, things you've never told anyone
parenthood                 — a new baby and the weight of it, a teenager you're losing touch with,
                             parenting through your own healing
big_life_moments           — move to a new country/city, a new chapter you're not ready for,
                             an anniversary that hits every year
```

### Onboarding change

`Onboarding.tsx` step "what brings you here" is replaced by a two-level picker:
1. Pick the groups that resonate (multi-select, no hard cap, gentle "most people pick 2–4")
2. For each picked group, pick specific experiences (also multi-select, all optional)

Stored as `profiles.life_experiences jsonb` ( `{ group: string, items: string[] }[]` ).

### Retrofit for existing clients

On next login, existing clients see a one-time soft prompt: "We've updated how we describe what you might be working through. Want to tell us, in your own life, what's here right now?" Skippable; never asked again if skipped.

### Drives three things

1. **Check-in adaptive prompts** — prompt registry has variants keyed to category groups (e.g., for `loss_and_change`: "Has anything reminded you of them today?"; for `parenthood`: "Did you get a moment for yourself today?").
2. **Companions/tracks filter** — `/tools` shows the user's relevant categories at the top, but everything remains browseable.
3. **Therapist context** — categories surfaced on client detail and embedded in the AI digest prompt so the narrative is shaped by what the client said they're carrying.

---

## Phase 4 — Therapist Intelligence Layer

This is where TheraLink stops being a per-client tool and becomes a practice instrument.

### 4a. Narrative pre-session digest (auto-generated)

New edge function `generate-pre-session-digest`. Triggered by `pg_cron` running every 15 minutes — for any `session_bookings` row whose `scheduled_at` is between **24h and 24h15m** from now and that doesn't yet have a digest, generate one.

Output is one paragraph of natural language, not bullets:

> "Anna has had a heavier week than the previous one. She's mentioned her mother three times in her check-ins (twice in the context of a difficult phone call). Her sleep has worsened. She's been using the grounding exercises most mornings, which she said helps. She said she wants to bring up boundaries with her mother in this session."

Stored in new table `pre_session_digests` (`session_booking_id`, `narrative`, `themes text[]`, `risk_summary`, `generated_at`). Visible on Therapist client view + the new weekly review email.

Inputs to the prompt: last 14 days of check-ins (free_text, prompt_response, mood gradient), life-experience categories, tool usage, any safeguarding flags. Model: `google/gemini-3-flash-preview` (with `gpt-5-mini` fallback if rate-limited).

### 4b. Caseload-wide search

New `src/components/therapist/CaseloadSearch.tsx` in the Therapist command center. Supports:

- Free-text semantic search across check-ins ("who's mentioned grief in the last 30 days?")
- Structured filters: not seen in N weeks, worsening trend, no check-in in N days, active risk flags

Implementation: a `search_caseload(therapist_user_id, query, filters)` SECURITY DEFINER RPC that joins `therapist_clients` + `check_ins`. Free-text uses Postgres `tsvector` on `check_ins.free_text` + `prompt_response`; AI rephrasing happens client-side via a small `interpret-caseload-query` edge function that translates "who's been getting worse?" into the right filter set.

### 4c. Theme tracking over time

For each client, a `client_themes` materialised view refreshed nightly. Counts entity/theme mentions across all check-ins, surfaces a sidebar on the client view:

> "Anna has mentioned her mother in 8 of the last 12 check-ins. This wasn't in your first three sessions with her."

Themes extracted by `generate-pre-session-digest` and persisted to `check_in_themes` (one row per (check_in, theme) pair).

### 4d. Risk Flag Dashboard

New therapist view tab **"Risk"**. Surfaces every active `safeguarding_flags` row across the entire caseload, ranked by recency + severity. Quick actions: mark reviewed, contact client, add a note. Already aligns with the existing safeguarding system from prior phases.

### 4e. Notes that write themselves

After a session, therapist taps "Draft note", types 30 seconds of observations into a textarea (or pastes notes). `draft-session-note` edge function (already exists — extended) returns a structured SOAP draft:

```text
Date / Themes / Key content / Plan / Risk status
```

Therapist edits + saves to `session_notes`. The 30-second input is **never** stored once the draft is generated.

### 4f. Outcome tracking

Existing PHQ-9 / GAD-7 assessments stay. New behaviour: every 4–6 weeks, a soft prompt on the client side ("It's been 6 weeks since your last check-up — want to do a quick 9-question one?"). Results feed a longitudinal chart on the therapist view. Driven by `send-assessment-reminder` (already exists) on a 42-day cadence.

### 4g. Supervision-ready PDF export

Button on client view: **"Export for supervision"**. Generates a PDF (themes, trends, mood chart, digests, session notes) over a selectable date range. PDF generated via Lovable's PDF skill in a new `export-supervision-pdf` edge function. Saved to `supervision_exports` bucket (therapist-private).

### 4h. Sunday weekly review email

New `send-weekly-therapist-review` edge function, cron'd to Sunday 7am in the therapist's timezone. Email body:

> "Here's how your week looks. You have 14 sessions. 3 clients have had a heavier-than-usual week (Anna, Sam, J.). Two haven't checked in for 10+ days. Here's what you might want to glance at before Monday."

Uses the digest infrastructure from 4a + the search/themes data from 4b/4c. Sent via the transactional email system (`weekly-therapist-review` template).

---

## Technical Notes

**Edge functions (new):** `generate-memory-narrative`, `generate-pre-session-digest`, `interpret-caseload-query`, `export-supervision-pdf`, `send-weekly-therapist-review`. All use Lovable AI via the AI Gateway — no user API keys.

**Migrations summary:**
- `check_ins`: add `mode`, `free_text`, `prompt_id`, `prompt_response`, `helped_response`
- `profiles`: add `life_experiences jsonb`
- New tables: `life_experience_categories` (seed), `pre_session_digests`, `check_in_themes`, `safeguarding_flags` (extended), `supervision_exports_meta`
- New view: `client_themes` (materialised)
- New RPC: `search_caseload`
- New buckets: `companion-audio` (public), `companion-video` (public), `supervision-exports` (private)
- New `pg_cron` jobs: pre-session-digest generator (every 15 min), client_themes refresh (nightly), weekly therapist review (Sunday 7am)

**Existing systems preserved:** Therapist-pays billing, AES-256/TLS 1.3 + RLS, life-experience-driven content gates clients see (clients remain free, no premium gates), Quiet Mode, messaging boundary system from the previous phase.

**Order of work within each phase:** Migration → edge function (if any) → backend wiring → UI → test. Each sub-phase (1, 2a, 2b, ...) is independently shippable.

**Risk + scope:** This is roughly 3–5 weeks of build at steady pace. Expect to test Phase 1 + 3 together (they reinforce — the check-in needs adaptive prompts, prompts need categories), then Phase 2 client-facing, then Phase 4 therapist-facing.

**Cost considerations:** Pre-session digest generation runs once per booked session per day, ~24h ahead. Caseload search AI interpretation runs only on free-text queries. Memory narrative cached 24h. Weekly review batches all therapists once a week. Expected gateway spend stays modest at current user volumes.
