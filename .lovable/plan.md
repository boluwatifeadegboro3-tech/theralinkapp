
## What's already done (skip these)
After reading the code, the previous implementation rounds already completed:
- Unread message badges on ClientCards and StatsGrid (fully wired)
- Session prep caching in `therapist_clients.settings`
- Risk Alert Details section in ClientDetailSheet

## Two new features to build

### 1. Quick Note popover on ClientCard

Add a `StickyNote` icon button to each `ClientCard` action row. When clicked, opens a small `Popover` with:
- A `Textarea` (max 500 chars, auto-focused) for the quick note
- A "Note Type" mini-select (Follow-up / Observation / Action Item) — simple 3-option row of toggle buttons
- "Save Note" button → inserts into `therapist_session_notes` as `note_type = <selected>`, `session_date = today`, `note_content = text`, `client_id`, `therapist_id`
- "Cancel" closes without saving
- After save: show success toast, close popover

**State added to `ClientCard`:**
```typescript
const [quickNoteOpen, setQuickNoteOpen] = useState(false);
const [quickNoteText, setQuickNoteText] = useState('');
const [quickNoteType, setQuickNoteType] = useState<'follow-up' | 'check-in' | 'observation'>('follow-up');
const [savingNote, setSavingNote] = useState(false);
```

**Props needed:** `therapistId: string` — passed from `ClientsTab` which passes it from `Therapist.tsx` (user.id already available there).

**Files:**
- `ClientCard.tsx` — add `therapistId` prop + quick note popover UI
- `ClientsTab.tsx` — thread `therapistId` prop down to `ClientCard` (and `RiskFlagClientCard` if needed)
- `Therapist.tsx` — pass `therapistId={user.id}` to `ClientsTab`
- `en/therapist.json` + es/fr/ar — add `clients.quickNote`, `clients.quickNoteSave`, `clients.quickNoteSaved`, `clients.quickNotePlaceholder`, `clients.quickNoteType`

### 2. Sessions This Week stat in TherapistStatsGrid

The stat card labelled `stats.sessionsThisWeek` already has an i18n key but is not displayed. The StatsGrid currently shows 4 cards; we'll replace the "Assignments" card (least clinically relevant at-a-glance) OR add it as a 5th making it a 2×3 grid on mobile / 5-col on desktop.

Best approach: replace the "Assignments" card with "Sessions This Week" and move assignments count to the sub-text of another card, OR add a 5th stat. Given the existing 2×4 grid the cleanest change is to **replace** the 4th stat ("Needs Attention") with a sessions count, and fold risk alerts into a badge on the client count — but the "Needs Attention" card has clinical value. 

**Decision: add sessions as a 5th card, change grid to `grid-cols-2 md:grid-cols-5`.**

**Where to query:**  
`TherapistStatsGrid` is a pure display component — no data fetching. The sessions count must be fetched in `Therapist.tsx` and passed as a new prop.

**New prop:** `sessionsThisWeek: number`

**Query in `Therapist.tsx` inside `fetchData`:**
```typescript
const weekStart = startOfWeek(new Date());
const weekEnd = endOfWeek(new Date());
const { count: sessionCount } = await supabase
  .from('therapist_client_video_sessions')
  .select('id', { count: 'exact', head: true })
  .eq('status', 'scheduled')
  .gte('scheduled_for', weekStart.toISOString())
  .lte('scheduled_for', weekEnd.toISOString());
```

**Files:**
- `Therapist.tsx` — add `sessionsThisWeek` state, fetch in `fetchData`, pass as prop
- `TherapistStatsGrid.tsx` — add `sessionsThisWeek` prop, add 5th stat card, update grid class to `grid-cols-2 md:grid-cols-5`
- `en/therapist.json` — `stats.sessionsThisWeek` already exists; add sub-copy keys: `stats.scheduledSessions`, `stats.noSessionsThisWeek`
- es/fr/ar mirrors

## Files to change

| File | Change |
|---|---|
| `ClientCard.tsx` | Add `therapistId` prop + quick note Popover + StickyNote button |
| `ClientsTab.tsx` | Thread `therapistId` prop to `ClientCard` calls |
| `Therapist.tsx` | Pass `therapistId={user.id}` to `ClientsTab`; add `sessionsThisWeek` state + fetch; pass to `TherapistStatsGrid` |
| `TherapistStatsGrid.tsx` | Add `sessionsThisWeek` prop; add 5th stat card; grid to `grid-cols-2 md:grid-cols-5` |
| `en/therapist.json` | Add quick-note keys + sessions sub-copy |
| `es/therapist.json` | Mirror in Spanish |
| `fr/therapist.json` | Mirror in French |
| `ar/therapist.json` | Mirror in Arabic |

No DB migration needed — `therapist_session_notes` and `therapist_client_video_sessions` both exist.
