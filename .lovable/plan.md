
## Three Issues to Fix

### Issue 1 — Streak counter broken (only shows max 7 days)

**Root cause**: `get_dashboard_data` SQL function fetches check-ins with `created_at >= seven_days_ago` — hard-capped at 7 days. `calculateStreak` receives at most 7 entries so can never report a streak longer than 7.

**Fix**: Change the `get_dashboard_data` function to fetch check-ins for the last 90 days for the `checkIns` array (enough to cover the longest milestone of 60 days). The `previousWeekCheckIns` section can stay at 14 days since it's only used for mood comparison.

**Migration**:
```sql
-- Change checkIns window from 7 days to 90 days
-- previousWeekCheckIns stays at 7–14 days window (for weekly comparison)
UPDATE the get_dashboard_data function:
  seven_days_ago → ninety_days_ago (for checkIns query only)
  Keep previousWeekCheckIns at 7–14 day window
```

This is a single SQL function update. No component changes needed — `calculateStreak` already works correctly once it receives enough history.

---

### Issue 2 — Every connected client should show in the dropdown

**Current behaviour**: All dropdowns in `TherapistInsightDashboard`, `TherapistWorkspace`, `SessionPrepTab`, and `CreateAssignmentDialog` receive `activeClients` (status = 'active' only). This is the correct filter for these use cases — pending clients haven't accepted yet so can't be assigned work or have insights viewed.

**Actual problem from image**: The `selectedClientId` in both `TherapistInsightDashboard` and `TherapistWorkspace` is initialised with `activeClients[0]?.client_user_id || ''` on the first render. The `useEffect` guard `!selectedClientId` means if `activeClients` changes (refetch), the selected client is NOT updated to reflect the new list. When `activeClients` is empty on first render then populates, the selector stays blank.

**Fix in `TherapistInsightDashboard`**: Remove the `!selectedClientId` guard — always sync `selectedClientId` to `activeClients[0]` if the current selection is not in the list:
```tsx
useEffect(() => {
  const ids = activeClients.map(c => c.client_user_id);
  if (!ids.includes(selectedClientId)) {
    setSelectedClientId(activeClients[0]?.client_user_id || '');
  }
}, [activeClients]);
```

**Same fix for `TherapistWorkspace`**.

Also add a "no clients" empty state guard that's more helpful — showing a button to go invite clients.

---

### Issue 3 — Improve the therapist console

From the screenshot and overall feedback, several UX improvements:

**A. Better stats header**: The current `TherapistStatsGrid` shows 4 simple number cards. Improve with richer context — add "Last active" timestamps, a mini mood indicator badge for clients with recent high stress.

**B. Client cards improvements in `ClientCard.tsx`**: 
- Add a streak/consistency badge showing how many check-ins the client did this week
- Show last check-in relative time more helpfully ("2h ago", "Yesterday" instead of just "N days ago")
- Add a coloured mood indicator dot (green/amber/red) based on last mood score

**C. Insight Dashboard improvements**:
- Add a "Weekly Summary" card at the top showing a plain-text AI summary of the client's week
- Fix the empty state when no check-in data — show "This client hasn't checked in yet" with a prompt to assign a check-in task

**D. Session Prep tab** — currently very minimal (just a select + button + raw text). Add structured sections to the result display:
- Parse and render the AI summary with sections (Key Triggers, Mood Overview, Suggested Topics)

**E. Tab layout** — the tabs bar scrolls horizontally on mobile but the active indicator can be hard to see. Ensure the active tab is visually clear.

---

## Files to Change

| File | Change |
|---|---|
| Database migration | Update `get_dashboard_data` to fetch 90 days of check-ins instead of 7 |
| `src/components/therapist/TherapistInsightDashboard.tsx` | Fix client selection sync; add weekly summary card; improve empty states |
| `src/components/therapist/TherapistWorkspace.tsx` | Fix client selection sync |
| `src/components/therapist/ClientCard.tsx` | Add mood colour dot; improve last check-in display; add weekly check-in count badge |
| `src/components/therapist/SessionPrepTab.tsx` | Add structured rendering of AI prep result with sections |
| `src/components/therapist/TherapistStatsGrid.tsx` | Show richer stats with context |
| `src/lib/streakUtils.ts` | Add timezone-safe streak calculation (minor hardening) |

---

## Technical Details

**Streak fix SQL** (migration):
```sql
CREATE OR REPLACE FUNCTION public.get_dashboard_data(p_user_id uuid)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  result json;
  ninety_days_ago timestamptz := now() - interval '90 days'; -- was 7 days
  seven_days_ago timestamptz := now() - interval '7 days';
  fourteen_days_ago timestamptz := now() - interval '14 days';
BEGIN
  SELECT json_build_object(
    'checkIns', ( -- Now fetches 90 days for streak calculation
      SELECT COALESCE(json_agg(row_to_json(ci) ORDER BY ci.created_at ASC), '[]'::json)
      FROM (
        SELECT id, mood_int, stress_int, created_at, reflection_text, feeling_tags
        FROM check_ins
        WHERE user_id = p_user_id
        AND created_at >= ninety_days_ago
      ) ci
    ),
    -- previousWeekCheckIns stays at 7–14 day window
    ...rest unchanged
  ) INTO result;
END;
$$;
```

**Client selector sync fix** (both Insight Dashboard + Workspace):
```tsx
useEffect(() => {
  const validIds = activeClients.map(c => c.client_user_id);
  if (activeClients.length > 0 && !validIds.includes(selectedClientId)) {
    setSelectedClientId(activeClients[0].client_user_id);
    setSelectedTCId(activeClients[0].therapistClientId || ''); // Workspace only
  }
}, [activeClients, selectedClientId]);
```

**Mood dot in ClientCard**:
```tsx
const moodColor = !client.lastCheckIn ? 'bg-muted' 
  : client.lastCheckIn.mood_int >= 7 ? 'bg-green-500'
  : client.lastCheckIn.mood_int >= 4 ? 'bg-amber-400'
  : 'bg-red-500';
// Add dot as small circle before the avatar
```
