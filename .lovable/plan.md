# Therapist Boundaries & Between-Session Model

Shipping all 8 pieces in one plan. Boundaries become a first-class feature, not a disclaimer.

## 1. Data model (one migration)

Add to `profiles` (therapist-side):
- `between_session_model` — enum: `pre_session_only | reviews_summaries | occasional | per_client`
- `review_cadence` — enum: `before_appointments | weekly | on_demand | never`
- `boundaries_public_note` — text (short, editable, shown on public profile)
- `boundaries_configured_at` — timestamptz
- `therapist_agreement_accepted_at` — timestamptz

Per-client override on `therapist_clients`:
- `review_cadence_override` (same enum, nullable) — used when therapist picks `per_client`

Sharing already exists (`check_ins.is_shared_with_therapist`, `reflections.shared_with_therapist`). Change defaults to **false** going forward and add:
- `sharing_default_by_therapist` (bool, per `therapist_clients`, default false) — clients see this reflected in the entry UI
- `session_summary_include` (bool) on `check_ins` and `reflections` — separate from "share now"

New table `session_summaries`:
- `therapist_user_id`, `client_user_id`, `period_start`, `period_end`, `metrics jsonb` (counts, mood/sleep trends, keywords), `shared_entry_ids uuid[]`, `suggested_topics text[]`, `generated_at`
- RLS: therapist reads their own rows; edge function writes with service role
- GRANT SELECT to authenticated (policy scopes to therapist), GRANT ALL to service_role

## 2. Therapist onboarding — new "Boundaries" step

Insert step in `TherapistApplicationForm.tsx` (between practice details and review):
- Between-session engagement (4 radio options from spec)
- Review cadence (4 radio options)
- Editable public boundaries note (prefilled from selections)
- **Required** Therapist Agreement checkbox (3-bullet copy from spec) — blocks submit; stamps `therapist_agreement_accepted_at`

Same fields also editable later in `TherapistSettingsView.tsx` under a new "Boundaries & availability" card. Removes/replaces the current freeform availability toggle.

## 3. Client-facing expectations

**Invite acceptance screen** (`MyTherapistCard.tsx` pending state + `/my-therapist`): show "Working with {name}" card with the therapist's boundary bullets rendered from their profile. Client must see it before accepting.

**Public therapist profile** (`TherapistProfilePage.tsx`): new "Working with {name}" section rendering:
- Between-session model (human copy)
- Review cadence
- Response expectation
- Emergency guidance (always shown, links to `/get-help`)

**Persistent client banner** (`TherapistConnectionBanner.tsx`): one-line summary of cadence + "not real-time" note, expandable to full boundaries.

## 4. Sharing controls (per entry)

Change default: **private**. In `CheckIn.tsx`, `JournalNewEntry.tsx`, `Reflect.tsx`, add a 3-state control at save:
- 🔒 Keep private (default)
- 👩‍⚕️ Share with therapist
- 📝 Include in next session summary

"Include in summary" sets `session_summary_include=true` without requiring `is_shared_with_therapist`. Update `CheckIn.tsx:216` which currently hardcodes `true`.

Add "Sharing" quick-review screen in client settings listing recent entries with per-row toggles.

## 5. Session summaries (replaces notification stream)

New edge function `generate-session-summary`:
- Trigger: (a) daily cron per active therapist-client pair honoring cadence, (b) manual "Generate summary" button in therapist client detail
- Aggregates since last summary: check-in count, mood delta, sleep delta, top keywords/themes (from existing `check_in_themes`), shared entries, suggested discussion topics via Lovable AI Gateway
- Writes to `session_summaries`
- Sends **one** notification per cadence window, not per entry

New component `SessionSummaryCard.tsx` used in dashboard + client detail. Replaces the "new journal" toast stream — `useMessageNotifications` filtered to drop per-entry therapist alerts (crisis alerts still break through — see #7).

## 6. Therapist dashboard rewrite

`TherapistWorkspace.tsx` / `ClientsTab.tsx` "Since your last review" panel per client:
- ✓/✗ check-in count in window
- Mood trend arrow
- # entries shared
- Cadence-aware "Review suggested" flag (uses existing `useTherapistAlertsCount` / `CaseloadHealth`)

Removes the per-entry feed. `RecentActivityFeed.tsx` becomes a collapsed secondary view.

## 7. Crisis guidance (client-side)

`riskDetection.ts` already scans text. Extend `CheckIn.tsx`, `JournalNewEntry.tsx`, `Reflect.tsx`, `SupportChatContainer.tsx` save paths: on hit, show a blocking supportive modal with:
- Immediate empathic message
- Emergency services + `/get-help` CTAs
- Explicit line: "Your therapist does not see entries in real time and may not see this immediately"
- Still writes the entry + still fires the existing `risk_flags` insert so therapist sees it in their next dashboard load (breaks through the summary batching)

## 8. Therapist Agreement

Handled in #2 as a required signup checkbox. Copy stored centrally in `src/config/therapistAgreement.ts` and mirrored on `/therapist-agreement` page.

## Technical section

**Files created**
- `supabase/migrations/<ts>_therapist_boundaries.sql` (schema + grants + RLS + trigger)
- `supabase/functions/generate-session-summary/index.ts`
- `src/components/therapist/BoundariesStep.tsx`
- `src/components/therapist/BoundariesCard.tsx` (settings + public profile shared)
- `src/components/client/WorkingWithTherapistPanel.tsx`
- `src/components/shared/EntrySharingControl.tsx`
- `src/components/shared/CrisisSupportDialog.tsx`
- `src/components/therapist/SessionSummaryCard.tsx`
- `src/components/therapist/SinceLastReviewPanel.tsx`
- `src/config/therapistAgreement.ts`
- `src/lib/therapistBoundaries.ts` (enum → copy mapping, cadence math)

**Files edited**
- `src/components/therapist/TherapistApplicationForm.tsx` (new step, agreement gate)
- `src/components/therapist/TherapistSettingsView.tsx` (boundaries card, replaces availability toggle)
- `src/pages/TherapistProfilePage.tsx` (public boundaries block)
- `src/pages/MyTherapist.tsx`, `src/components/client/MyTherapistCard.tsx` (show boundaries pre-accept)
- `src/components/therapist/TherapistConnectionBanner.tsx` (cadence summary)
- `src/pages/CheckIn.tsx`, `src/pages/JournalNewEntry.tsx`, `src/pages/Reflect.tsx` (sharing control, crisis dialog, default private)
- `src/components/therapist/TherapistWorkspace.tsx`, `ClientsTab.tsx`, `ClientDetailPanel.tsx` (Since-last-review panel, summary card)
- `src/hooks/useMessageNotifications.ts` (suppress per-entry therapist alerts; keep crisis)
- `src/i18n/locales/en/*` (all new copy) + parity keys in other locales via existing i18n test

**Not changed**
- Auth flow, existing check-in save path shape (adds fields, doesn't reshape)
- Therapist billing / subscription gating
- Existing `risk_flags` pipeline (only augmented, not replaced)

**Rollout note**
Existing therapists without boundaries configured see a one-time modal on next portal load prompting them to complete boundaries; until then their public profile shows a neutral "This therapist hasn't set boundaries yet" placeholder rather than false claims.
