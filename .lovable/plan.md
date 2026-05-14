# Between-Sessions Rework — TheraLink

A staged transformation of the client experience: away from "courses to complete," toward an evidence-aligned, on-demand, adaptive companion. Therapist-side features (digest, alerts, video, notes) are untouched except where they receive new client-side signals.

---

## Phase 0 — Strip & re-anchor (foundation)

Goal: remove course-framing without destroying the underlying content.

- **Demote Guided Tracks** from primary navigation. Tracks page stays accessible from a "Library" tab but is no longer surfaced on the dashboard, onboarding, or recommendations.
- **Detach modules/companions from sequence**. Drop "Module 1 of 8" framing, progress bars, and completion percentages on the client side. Keep the lessons themselves as a searchable, on-demand reading library.
- **Remove "Focus Areas" from the Profile / Settings page** (the grid in the screenshot). The taxonomy stays in the database — but as adaptive lenses (Phase 2), not a user-managed field.
- **Keep untouched**: crisis support button, grounding exercises content, mood/check-in spine, pre-session digest, therapist portal.
- **Permission language pass**: copy sweep across dashboard, check-in, empty states. Replace streak/completion/"keep going" language with permission lines ("It's okay this is still hard," "There's no schedule for this," "You're allowed to skip today").

Out of scope here: deleting any database tables, deleting therapist-side curriculum tools, changing curriculum-rules memory yet (will revise after Phase 1 ships).

---

## Phase 1 — Tier 1: the new spine

The dashboard's center of gravity moves from "today's lesson" to **Moments + Capture + Adaptive Check-in**.

### 1. Moments library (replaces Tracks on the dashboard)

Six entry points, one tap each, immediate tool — no module wrapper:

- I'm spiralling → existing Spiral session flow
- I can't sleep → short wind-down (breath + body scan, ~3 min)
- I need to ground myself → 5-4-3-2-1 (already exists, surface here)
- I'm grieving today → "Sit with this" mode (Phase 2) + gentle prompt
- I'm overwhelmed → box breathing + permission line
- I just need to sit with something → Sit with this mode

Each Moment ends with: "Would you like to capture anything from this?" → opens Capture.

### 2. Voice notes for check-ins

Add voice input as a first-class alternative to text on:

- Daily check-in reflection field
- Capture-this (below)
- Evening Ritual / pre-session bridge  
Stored as audio + auto-transcript (Lovable AI / Whisper). Therapist digest reads transcript only.

### 3. Capture-this (one-tap moment recording)

Floating action button visible on dashboard, check-in, and Moments. Opens a near-blank screen: voice or text, no prompts, no required fields, no tags. Saves to a new `captured_moments` stream visible in Reflections and feeds the pre-session digest.

### 4. Adaptive check-in prompts

Use the existing `life_experiences` taxonomy (already in profile) as a **lens**, not a profile field. Check-in reflection prompt is selected based on the user's lenses + time of day + recent mood:

- grief lens → "Did something today remind you of them?"
- burnout lens → "Where did your energy go today?"
- anxiety lens → "What was your body doing today?"  
Prompt selection lives in `src/lib/checkin/adaptivePrompts.ts` (already exists — extend it).

### 5. Pattern reflections

Background job + dashboard card. Surfaces 1 insight at a time when confidence is high:

- "You've mentioned your mother in 5 check-ins this month."
- "Your sleep tends to dip on Sundays."
- "Your mood is steadier on days you check in before noon."  
Sources: `check_ins`, `check_in_themes`, `captured_moments`, reflection text. Generated weekly via edge function, stored in a new `pattern_reflections` table, dismissible.

---

## Phase 2 — Tier 2: depth & retention

- **Memory of progress** card: "3 months ago you most often felt anxious. This month it's tired." Computed from check-in history. Shown monthly on dashboard.
- **Sit-with-this mode**: route `/sit`. Black/cream screen, single line "You don't have to do anything. I'm just here," ambient timer that never nags. Optional capture at the end.
- **Body-based check-ins**: add "Where in your body?" step to the check-in stepper — a tap-on-figure or chips (chest, throat, stomach, jaw, shoulders, none). New column on `check_ins`.
- **Anniversary returns**: edge function scans for entries 3/6/12 months old today, surfaces one as a gentle dashboard card. Read-only re-encounter, with optional "write a note to that version of you."
- **Pre-session bridge**: 48h before a scheduled session, push + in-app prompt: "What do you want to bring into your next session?" Answer flows into `pre_session_digests` as a new field.

---

## Phase 3 — Tier 3: language & ritual

- **Emotional vocabulary expansion**: when a check-in reflection is ≤2 words or uses a flat word ("fine," "okay," "bad"), offer 4 more precise alternatives inline.
- **Letters mode**: new tool under Therapeutic Tools — to younger self, future self, someone lost, a part of self. Saved privately, never shared with therapist unless user explicitly attaches.
- **User-designed daily anchor**: during onboarding (and editable in Settings), user writes one ritual sentence. Shown on dashboard as a single quiet card. No notifications.
- **End-of-week reflection**: Sunday morning optional 3-question prompt. Goes into therapist's weekly review only if user toggles "share."

---

## Technical notes

**New tables**

- `captured_moments` — `user_id, kind ('voice'|'text'), audio_path, text, transcript, created_at`. RLS: owner only; therapist read via existing `therapist_clients` link if user opts in.
- `pattern_reflections` — `user_id, kind, body, source_window_start/end, dismissed_at, created_at`. RLS: owner only.
- `user_anchor_ritual` — single row per user (or column on `profiles`).
- New columns on `check_ins`: `body_location text[]`, `audio_path text`, `audio_transcript text`.

**New / changed edge functions**

- `generate-pattern-reflections` (weekly cron) — themes + mention frequency + simple time-of-day stats over 30/90 days, summarized by Lovable AI Gateway (Gemini Flash).
- `generate-anniversary-cards` (daily cron) — finds entries N months old today.
- Extend `generate-pre-session-digest` to include the 48h "bridge" answer + recent captured moments.
- New `transcribe-voice-note` (called from client after upload to Storage).

**Storage**

- Private `voice-notes` bucket. RLS: owner read/write; signed URLs for therapist playback only via explicit share.

**Code locations**

- Dashboard rebuild: `src/pages/Dashboard.tsx` + new `src/components/dashboard/MomentsGrid.tsx`, `CaptureFab.tsx`, `PatternReflectionCard.tsx`, `MemoryOfProgressCard.tsx`.
- Adaptive prompt extension: `src/lib/checkin/adaptivePrompts.ts`.
- Tracks demotion: remove from primary nav (`src/App.tsx` routes stay; nav components updated). Track list view kept under Library.
- Settings cleanup: remove `GoalSettings` from `src/pages/Profile.tsx` (or wherever it's mounted). Component file kept until Phase 2 confirms no re-use.
- Permission-language copy pass: `src/i18n/locales/en/*.json` first, then propagate to other locales via existing parity test.

**Memory updates after Phase 0 ships**

- Replace `Guided Tracks Rules` memory (7-10 lessons / 4 stages) with a "Library, not curriculum" rule.
- Update `User Profile Standards` to reflect Focus Areas removal.
- Add a new memory: "Moments-first dashboard model."

---

## Out of scope for this plan

- Therapist-side UI changes beyond consuming new digest fields.
- Deleting existing module/companion rows from the database (kept as Library content).
- Pricing / billing changes.
- Localizing new strings beyond English in Phase 0/1 (handled in a follow-up i18n pass).

---

## Open questions before build

1. **Tracks visibility**: hide entirely from clients, or keep under a "Library" tab as on-demand reading? Plan assumes the latter.
2. **Companions**: same question — keep as on-demand reads or hide?
3. **Voice note retention**: keep audio forever, or auto-delete after transcript (e.g., 30 days)? Affects storage cost + privacy posture.
4. **Phase 0 scope confirmation**: do you want the Focus Areas grid removed from Settings *now* (Phase 0), or only once adaptive lenses (Phase 1) are live so users aren't left without any way to set context?
5. **Moments set**: are the six entry points above the right six, or do you want to swap any (e.g., add "I'm angry," "I'm dissociating")?

1. Tracks — keep in a Library tab, but plan to deprecate

Don't hide entirely. Don't waste months of work. Keep all 13 core programs and 21 companion tracks under a single "Library" tab in secondary navigation — not the home screen, not promoted.

But frame it internally as a 3-6 month sunset. Once the Moments library matures and you have data on what clients actually open, deprecate the tracks that don't get touched. Don't maintain dead content forever. Set a review date: 90 days from now, look at the analytics, kill what isn't used.

The Library tab also gives therapists something to point clients to when relevant. That's a small but real use case.

2. Companions — same Library tab, but list these first

Same answer, but prioritise the companions over the core programs inside the Library. The companions are shorter (3 modules), more emotionally specific, and more likely to match a real moment. Programs feel like courses; companions feel like reads.

Order the Library: Companions section on top, Core Programs below.

3. Voice note retention — auto-delete audio after 30 days, keep transcript

This is the right call for three reasons.

Privacy. A voice recording of someone crying or in crisis at 2am is one of the most sensitive data points imaginable. The shorter you hold it, the lower your breach exposure and the stronger your story to therapists like Debs.

GDPR posture. Data minimisation is a GDPR principle. Holding voice indefinitely without a clear necessity is hard to defend. Holding transcripts is easier to justify because they serve the digest function.

Storage cost. Audio files are 100x larger than text. At scale this matters.

One override. Let the client mark individual entries as "keep forever" if they want to preserve a specific voice note. Default to 30 days, manual override per entry to keep. Default to transcript-only after that.

Don't market this loudly. Just bake it in.

4. Phase 0 scope — keep Focus Areas in Settings until Phase 1 ships

Don't remove the existing Focus Areas grid before the adaptive lenses are live. Users need some way to set context, even imperfect. Removing the old UI before the new one exists leaves clients without a way to tell Theralink what they're carrying.

Sequence it: ship adaptive lenses (Phase 1), migrate existing Focus Areas data forward so nobody loses what they've already selected, then deprecate the old grid UI. Hard cutover after Phase 1 is live and tested, not before.

5. Moments — yes, add anger. Replace "I can't sleep" and "sit with something"

Your instinct on anger is right. Anger needs its own entry — it's clinically distinct from anxiety, has its own tools, and most apps ignore it. Add it.

On dissociation — the state matters, the word doesn't. Most clients won't recognise "I'm dissociating" as describing their experience. Use plain language: "I feel far away." Same state, accessible word.

Drop two from the original six:

"I can't sleep" — at 3am, the actual state is usually spiralling, overwhelmed, or activated. Sleeplessness is a symptom, not the entry point. The underlying state is what needs the tool.

"I just need to sit with something" — make this a separate "Sit with this" mode (the blank-space feature), not a Moment. Different shape of feature.

The optimal six:

I'm spiralling — anxiety, rumination, racing thoughts

I'm overwhelmed — stress, too much input, can't cope

I need to ground myself — body activated, panic edges

I feel far away — dissociation, numbness, disconnection

I'm angry — anger needing somewhere to go

I'm grieving — waves of loss

This covers the six clinically distinct acute states between sessions. Anything else is a variant of one of these. Six is the right number — more than that, decision paralysis kicks in when someone's already in distress.

One additional flag for Lovable that wasn't in your questions but should be:

When a client taps any Moment, do not require them to fill in a check-in first. The Moment opens directly into the tool. The friction has to be zero — they're in distress when they tap. Capture data passively (what they tapped, when) but don't make them do anything before getting help.