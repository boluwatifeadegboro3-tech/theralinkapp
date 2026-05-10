
## Part 1 — How to view and accept people on the waitlist (today)

There are **two** waitlists in TheraLink and right now neither has a proper "approve" UI. Here's the truth:

**A. Early-access signups** (landing page email capture → `early_access_signups` table)
- Only admins can read this table (RLS already in place).
- There is **no admin page** to view or "accept" these people yet. They sit in the database and get pinged when you flip `notified=true`.

**B. Circle waitlists** (`circle_members.status = 'waitlist'` + `circle_waitlist_invites`)
- Counts are visible in **Admin → Circle Analytics**.
- Promotion is **automatic**: when an active member leaves, `Circles.tsx` picks the oldest waitlisted user and creates an invite via `circle_waitlist_invites` (24h to accept).
- There is **no manual "Accept this person now" button** for moderators or admins.

So the short answer: **you can't accept anyone manually today** — you can only see counts. We need to build the management UI. That's Phase 1 below.

---

## Part 2 — Roadmap audit (what already exists vs your list)

| Item | Status | Where |
|---|---|---|
| Therapist availability toggle | ✅ Built | `TherapistSettingsView`, `TherapistAvailabilityManager` |
| Therapist notification toggles (3 switches, localStorage) | 🟡 Partial — UI only, doesn't actually gate anything | `TherapistSettingsView` |
| Session prep digest 15 min before | 🟡 Partial — `generate-session-prep` + `SessionPrepPreview` exist, but no auto-open timer | `supabase/functions/generate-session-prep` |
| PDF export of client progress | ✅ Built | `lib/exportClientProgressPDF.ts` |
| PHQ-9 / GAD-7 / WHO-5 outcome tracking | ✅ Built | `clinical_assessments`, `Assessment.tsx`, therapist visibility via RPC |
| Risk / safeguarding flags | ✅ Built | `risk_flags` table, `notify_therapist_of_risk_flag` trigger, keyword detection |
| Caseload search ("everyone who mentioned grief", "haven't seen 2+ wks") | ❌ Missing | — |
| Client "just dump it" mode (unstructured journal) | ✅ Built | `Journal.tsx`, `JournalNewEntry.tsx` |
| Adaptive reflection prompts | 🟡 Partial — context-aware prompts exist by time/mood | `context-aware-journaling-prompts` memory |
| "What I want my therapist to know next week" prompt | ❌ Missing as a discrete pre-session note | — |
| Crisis safety net (helplines, urgent flag, "stay with me") | 🟡 Partial — `/get-help`, spiral support, risk flags exist; UK helpline one-tap and "stay with me" loop not explicit | `GetHelp.tsx`, `EmergencyCalm.tsx` |
| Memory of progress ("2 months ago anxious, now calm") | 🟡 Partial — `Growth.tsx`, `useGrowthData` track trends, but no narrative reflection card | — |
| Voice-note check-ins | ❌ Missing for check-ins/journal (audio used elsewhere only) | — |
| Client-set goals tracked over time | 🟡 Partial — `profiles.support_goals` exists at signup, no progress tracking against them | — |

---

## Part 3 — Phased build plan

### Phase 1 — Waitlist management (this week, ships first)
1. **Admin → Early Access page**: list `early_access_signups` (email, role, locale, source, date), search, mark-as-notified, "Send invite email" action that fires a transactional email and flips `notified`.
2. **Moderator/Admin → Circle Waitlist tab** (per circle): list waitlisted members in order, show join date, and add **Promote now** (moves `circle_members.status` from `waitlist` → `active` if seats available, else creates a `circle_waitlist_invites` row) and **Remove** actions. Keep the existing auto-promotion on-leave behaviour.
3. Update outreach copy to reference the new control.

### Phase 2 — Quiet Mode for therapists (highest-impact conversion lever)
A new `therapist_quiet_mode` JSON column on `profiles` with four controls, all defaulting to **on** (most-private):
- `suppress_all_notifications` — kills push/email for client signals (risk flags excluded).
- `availability_windows` — array of `{day, start, end}`; insights/digests only deliver inside these.
- `session_prep_only` — check-ins/reflections hidden from dashboard outside a configurable pre-session window (default 15 min before scheduled session, ends at session end).
- `risk_flag_override` — risk/safeguarding flags always break through (recommended on).

UI lives in `TherapistSettingsView` as a new "Quiet Mode" card. Replace the current localStorage notification toggles with this server-backed config so it actually gates push send (`send-therapist-reply-push`, message notification triggers) and dashboard visibility (gate `ClientCard`/`PreSessionDigest` reads on the window).

### Phase 3 — Caseload-wide search + session-prep timer
- Search bar in Clients tab: full-text over `check_ins.reflection_text` + `feeling_tags`, plus quick filters ("not seen ≥14d", "risk flagged", "missed check-ins ≥7d"). Server-side via a new `search_caseload` RPC that respects `therapist_can_view_client`.
- Auto-opening session-prep view: when within 15 min of a `video_sessions` start, a banner/route auto-launches `SessionPrepPreview` for that client. Already have the data; just need the trigger.

### Phase 4 — Client side enhancements
- **"Note for my therapist next week"**: tagged journal entry type (`journal_entries.kind = 'pre_session_note'`) surfaced in the therapist's session prep digest.
- **Voice-note check-in**: optional audio input on `CheckIn.tsx` and journal; store in a private `voice-notes` storage bucket with strict RLS; transcribe via existing `text-to-speech`-style edge function (new `transcribe-voice-note` using Lovable AI).
- **Progress reflection card** on Dashboard: monthly "Two months ago your most common feeling was *anxious*. This month it's *calm*." Backed by aggregate over `check_ins.feeling_tags`.
- **Client goals tracker**: new `client_goals` table (`user_id`, `title`, `created_at`, `archived_at`). Quiet weekly self-rating 1–5 against each goal; therapist sees the trend.

### Phase 5 — Crisis safety polish
- One-tap UK helplines on `/get-help` (Samaritans 116 123 `tel:` link, Shout SMS 85258).
- Opt-in "Tell my therapist I need urgent support" → creates a high-priority `risk_flag` and notifies the connected therapist immediately (bypasses Quiet Mode).
- "Stay with me" looping grounding mode (extends existing `EmergencyCalm` with auto-loop until user dismisses).

---

## Technical details (for implementer)

- New tables: `client_goals`, `client_goal_ratings`. Storage bucket: `voice-notes` (private, RLS = owner + connected therapist via `therapist_can_view_client`).
- New columns: `profiles.therapist_quiet_mode jsonb`, `journal_entries.kind` (or new `pre_session_notes` table if `journal_entries` doesn't exist — verify before migrating).
- New RPC: `search_caseload(therapist_id, query, filters)` SECURITY DEFINER with audit log.
- New edge function: `transcribe-voice-note` (Lovable AI Gateway, Whisper-equivalent or Gemini audio).
- Gating: extend `send-therapist-reply-push` and trigger functions to read `therapist_quiet_mode` before enqueueing.
- All new client data tables get RLS: owner full access + `therapist_can_view_client` read for connected therapists.

---

**Recommended first ship**: Phase 1 (waitlist UI) + Phase 2 (Quiet Mode). Together they take ~1–2 builds and directly address the conversion blocker you flagged.
