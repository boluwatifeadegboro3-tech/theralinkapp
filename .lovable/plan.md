
## Full Analysis

### Scope of work — 6 distinct tasks

**1. i18n: Translate remaining hardcoded English strings**
Most therapist console components (`TherapistInsightDashboard`, `TherapistWorkspace`, `ClientCard`, `TherapistStatsGrid`, `SessionPrepTab`) use zero `useTranslation` calls — all strings are hardcoded English. The `therapist.json` translation files exist for en/es/fr/ar but have no keys for "workspace", "insights", "clientCard", "sessionPrep" sections. Dashboard check-in components also have many untranslated strings.

Plan:
- Add new keys to `en/therapist.json` for: workspace, insights, clientCard, sessionPrep sections
- Mirror those keys in `es/therapist.json`, `fr/therapist.json`, `ar/therapist.json`
- Wire `useTranslation('therapist')` into: `TherapistInsightDashboard`, `TherapistWorkspace`, `ClientCard`, `TherapistStatsGrid`, `SessionPrepTab`
- Update `Therapist.tsx` tabs (currently hardcoded "Clients", "Exercises", "Insight Dashboard" etc.)

**2. Therapist Availability Calendar + Client session request flow**
No `therapist_availability` table exists. Need:
- DB migration: `therapist_availability_slots` table (therapist_id, day_of_week, start_time, end_time, is_active)
- DB migration: `session_requests` table (therapist_client_id, requested_at, proposed_time, status: pending/confirmed/declined, client_note)
- New `TherapistAvailabilityManager.tsx` component in therapist workspace — a tab where therapist sets their weekly availability slots
- On `/my-therapist` (client side): show available time slots calendar, "Request Session" button that creates a `session_requests` row
- Therapist sees session requests in a new "Requests" area with Confirm/Decline buttons that optionally create a `therapist_client_video_sessions` row on confirm

**3. Monthly Progress PDF Report in Therapist Console (Insight Dashboard)**
The `TherapistInsightDashboard` already shows charts for the selected client but has no export. Need to:
- Add "Generate Monthly Report" button to `TherapistInsightDashboard.tsx`
- Create `exportClientProgressPDF.ts` utility (separate from existing workspace PDF) that generates a PDF with: mood trend chart data (tabular), avg mood/stress, check-in frequency, feeling tag summary, completed assignments count, key session themes from notes
- This is purely client-side jsPDF, no new edge function needed

**4. My Sessions — client-facing (already partially built, needs enhancements)**
`MyTherapist.tsx` already has a Sessions tab with `useVideoSessions`. Currently missing:
- "Request Reschedule" button on past/upcoming sessions → sends a message or creates a session_requests row
- Clear visual distinction between upcoming (join button) vs past sessions
- Request a new session button (links to availability calendar once implemented in #2)

**5. Custom client name editable by therapist**
Currently `settings` JSONB in `therapist_clients` stores workspace data (goals, milestones, observations). We can store `custom_label` there too — no migration needed.
- Add an inline edit field on `ClientCard.tsx` (pencil icon next to the name) that saves `settings.custom_label` to the `therapist_clients.settings` JSONB
- In `Therapist.tsx` `fetchData`, read `settings.custom_label` from the `therapist_clients` row and use it as the display name override (takes priority over `profile.nickname`)
- Need to fetch `settings` in the main client query

**6. Improve AI Session Prep**
The edge function already uses Gemini 2.5 Flash and sends a well-structured prompt. The parsing in `SessionPrepTab.tsx` handles structured output. The main improvements needed:
- Update the AI system prompt to explicitly output JSON-structured sections (less ambiguous parsing)
- Add a "Copy Summary" button and "Save to Notes" button that inserts the prep into a new session note
- Add `lastGeneratedAt` timestamp display so therapists know when prep was last generated
- In `SessionPrepTab.tsx`: Add a "Refresh" icon button to regenerate; show client name prominently in the header of the generated card

---

## Files to Change

| File | Change |
|---|---|
| DB migration | `therapist_availability_slots` + `session_requests` tables |
| `src/i18n/locales/en/therapist.json` | Add workspace, insights, clientCard, sessionPrep keys |
| `src/i18n/locales/es/therapist.json` | Mirror in Spanish |
| `src/i18n/locales/fr/therapist.json` | Mirror in French |
| `src/i18n/locales/ar/therapist.json` | Mirror in Arabic |
| `src/components/therapist/TherapistInsightDashboard.tsx` | i18n + "Generate Monthly Report" button |
| `src/components/therapist/TherapistWorkspace.tsx` | i18n + read custom_label |
| `src/components/therapist/ClientCard.tsx` | i18n + inline name editing (pencil icon) |
| `src/components/therapist/TherapistStatsGrid.tsx` | i18n |
| `src/components/therapist/SessionPrepTab.tsx` | i18n + "Save to Notes" + "Copy" + refresh button + last generated timestamp |
| `src/lib/exportClientProgressPDF.ts` (NEW) | Monthly client progress PDF utility |
| `src/components/therapist/TherapistAvailabilityManager.tsx` (NEW) | Therapist sets weekly availability slots |
| `src/pages/Therapist.tsx` | i18n on tabs + custom_label in fetchData + include settings in query |
| `src/pages/MyTherapist.tsx` | Availability calendar / session request flow |

---

## Key Technical Details

**Custom label storage** — no migration needed:
```ts
// In fetchData query — add settings to select:
.select('id, client_user_id, status, connected_at, invited_at, settings')

// Extract custom label:
const customLabel = (client.settings as any)?.custom_label || null;
const displayName = customLabel || profileData?.[0]?.nickname || fallbackName;
```

**Inline name edit in ClientCard** — adds a `Pencil` icon that toggles an inline `<Input>`:
```tsx
// On save → supabase.from('therapist_clients').update({ settings: { ...existingSettings, custom_label: newName } })
```

**Availability tables (migration)**:
```sql
CREATE TABLE public.therapist_availability_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_id uuid NOT NULL,
  day_of_week integer NOT NULL, -- 0=Sun ... 6=Sat
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE public.session_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  therapist_client_id uuid NOT NULL REFERENCES therapist_clients(id) ON DELETE CASCADE,
  requested_by uuid NOT NULL,
  proposed_time timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  client_note text,
  therapist_note text,
  created_at timestamptz DEFAULT now()
);
-- RLS: therapist can see requests for their clients; client can see their own
```

**Monthly Report PDF** — extends existing jsPDF pattern:
```ts
// exportClientProgressPDF(options) generates:
// - Header: client name + report period  
// - Mood trend table (date | mood | stress | tags)
// - Summary stats (avg mood, avg stress, check-in frequency)
// - Top 5 feeling tags with counts
// - Completed assignments list
// - All saved to file: theralink-progress-{client}-{month}.pdf
```

**Session Prep improvements**:
- `onSaveToNotes(summary)` callback from `SessionPrepTab` → parent calls `supabase.from('therapist_session_notes').insert({ ... content: summary, note_type: 'session_prep' })`
- `generatedAt` state tracks timestamp, displayed as "Generated just now" / "Generated 5 min ago"
- Refresh icon re-calls `onGenerate()` when prep already exists
