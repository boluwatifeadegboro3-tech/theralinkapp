
## All Issues to Address

### 1 — PDF Export from Therapist Workspace
`jsPDF` is already installed. The Workspace has session notes, treatment goals, and observations stored in the `settings` JSONB column of `therapist_clients` and `therapist_session_notes` table. Need to add an "Export PDF" button in `TherapistWorkspace.tsx` that uses `jsPDF` to generate a structured report combining:
- Client info (nickname, connection date)
- Session notes from `SessionNotesHistory` (fetched separately)
- Treatment goals from `workspace.goals`
- Milestones from `workspace.milestones`
- Clinical observations from `workspace.observations`

Create a new `src/lib/exportPDF.ts` utility for the PDF generation logic and add a download button to the workspace header.

### 2 — Session Scheduling: What Happens After a Scheduled Session
The `ScheduleVideoModal` already saves to `therapist_client_video_sessions` table. The `VideoSessionCard` shows join/cancel buttons. The question "what happens next" means the **post-session flow** is missing:
- After a session time passes, sessions stay as "scheduled" unless manually changed
- Therapists need to be able to mark a session as completed and immediately write session notes
- Clients need to see upcoming/past sessions from their `/my-therapist` page

**Fix A**: Add a "Sessions" tab to `TherapistWorkspace.tsx` that lists all video sessions for the selected client using `useVideoSessions` and shows `VideoSessionCard` components. After a session ends (past scheduled time), show a "Write Notes" prompt that pre-selects "Follow-up" type and opens `SessionNotesEditor`.

**Fix B**: Add a database trigger/migration that auto-marks sessions as `completed` when their scheduled time + duration has passed. Actually, this is simpler to handle in the UI — show expired sessions with a "Mark Complete & Add Notes" button.

**Fix C**: Update `MyTherapist.tsx` (the client's page) to show the upcoming sessions tab using `useVideoSessions` with the `therapistClientId`.

### 3 — Real-time risk flag notification badge in therapist console
Currently `TherapistHeader.tsx` has no notification badge. The `risk_flags` table exists. We need:

**A**: Create a `useTherapistRiskAlerts` hook that:
- Queries `risk_flags` for unresolved flags where the flagged user is one of the therapist's active clients
- Subscribes to Supabase Realtime on `risk_flags` table for INSERT events
- Returns `unreadRiskCount`

**B**: Update `TherapistHeader.tsx` to import this hook and show a red badge on a Bell icon if `unreadRiskCount > 0`.

**C**: Clicking the badge shows a dropdown listing which clients have risk flags (names visible) with links to their profile.

**Problem**: The `risk_flags` table RLS only allows the user to see their own flags (not therapists seeing client flags). The `get_client_risk_flags_for_therapist` RPC already exists. For realtime, we need the therapist's server-side access. Since the RPC exists, we can poll it on a 30-second interval instead of true realtime, OR we create a new `therapist_risk_alerts` notification table. 

**Simplest approach**: Add a realtime-enabled query on `risk_flags` using the existing RPC function `get_client_risk_flags_for_therapist` for each client — polling is impractical for multiple clients. Instead, create a `therapist_alert_notifications` migration that:
- Adds a row to a notification table when a risk flag is inserted (via DB trigger)
- Therapist can query their own notifications in realtime

**Alternative**: Since `message_notifications` already has realtime enabled and `useMessageNotifications` hook already exists, insert a `message_notifications` row of type `risk_flag` for the therapist when a client has a high-risk check-in. This is already infrastructure that works.

**Best approach**: Use a DB trigger on `risk_flags` that inserts a `message_notifications` row for the connected therapist when a new unresolved risk flag is created. The existing `MessageNotificationBell` in `DashboardHeader` already handles this for clients — we just extend it to work for therapist risk alerts. Also add the bell to `TherapistHeader.tsx` and handle the `risk_flag` notification type.

Migration needed:
```sql
-- Trigger: when risk_flags is inserted, notify connected therapist
CREATE OR REPLACE FUNCTION notify_therapist_of_risk_flag()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_therapist_id uuid;
BEGIN
  -- Find active therapist for this client
  SELECT therapist_user_id INTO v_therapist_id
  FROM therapist_clients
  WHERE client_user_id = NEW.user_id
  AND status = 'active'
  LIMIT 1;
  
  IF v_therapist_id IS NOT NULL THEN
    INSERT INTO message_notifications (user_id, message_type, reference_id)
    VALUES (v_therapist_id, 'risk_flag', NEW.id);
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_risk_flag_created
AFTER INSERT ON risk_flags
FOR EACH ROW EXECUTE FUNCTION notify_therapist_of_risk_flag();
```

### 4 — Client notifications: new assignment + new message alerts
When a therapist assigns an exercise, the client should see a notification badge. Currently inserting to `therapist_assignments` doesn't trigger any notification.

**Similar approach**: Add a DB trigger on `therapist_assignments` (INSERT) that creates a `message_notifications` row for the `client_id` of type `new_assignment`. The existing `MessageNotificationBell` in `DashboardHeader` will show it automatically since it handles all `message_notifications` rows. Update `MessageNotificationBell` to handle `new_assignment` type navigation → go to `/my-therapist`.

Also for messages: `therapist_client_messages` INSERT already should trigger a notification for the recipient. Check if this is wired — it's not. Add a trigger there too.

Migration:
```sql
-- Trigger: new assignment notification for client
CREATE OR REPLACE FUNCTION notify_client_of_assignment()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO message_notifications (user_id, message_type, reference_id)
  VALUES (NEW.client_id, 'new_assignment', NEW.id);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_assignment_created
AFTER INSERT ON therapist_assignments
FOR EACH ROW EXECUTE FUNCTION notify_client_of_assignment();

-- Trigger: new message notification for recipient
CREATE OR REPLACE FUNCTION notify_message_recipient()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_recipient_id uuid;
BEGIN
  -- Get the other party in this therapist_client relationship
  SELECT 
    CASE WHEN tc.client_user_id = NEW.sender_id 
      THEN tc.therapist_user_id 
      ELSE tc.client_user_id 
    END INTO v_recipient_id
  FROM therapist_clients tc
  WHERE tc.id = NEW.therapist_client_id;
  
  IF v_recipient_id IS NOT NULL THEN
    INSERT INTO message_notifications (user_id, message_type, reference_id)
    VALUES (v_recipient_id, 'therapist_client', NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_message_sent
AFTER INSERT ON therapist_client_messages
FOR EACH ROW EXECUTE FUNCTION notify_message_recipient();
```

Update `MessageNotificationBell.tsx`:
- Handle `new_assignment` type → label "New exercise assigned", navigate to `/my-therapist`
- Handle `risk_flag` type → label "Client risk alert", navigate to `/therapist`
- Handle `therapist_message` properly

### 5 — Client name shows as "Client" instead of real name
In `SessionPrepTab.tsx` and `CreateAssignmentDialog.tsx`, clients render as `client.profile.nickname || 'Client'`. The `profile.nickname` is what users set in their profile. If a user hasn't set a nickname, it falls back to "Client". 

The fix: in `Therapist.tsx` `fetchData`, where we call `get_client_profile_for_therapist`, the RPC returns `nickname`. If nickname is null, we should try to get first name from profiles. However, to avoid privacy issues, nicknames are by design anonymous. 

**The real issue**: the dropdown says "Client" because `profile.nickname` is null for users who haven't set a display name. 

**Fix**: In `fetchData` in `Therapist.tsx`, when `profileData[0].nickname` is null, generate a consistent pseudonym like "Client #1", "Client #2" based on the client's position in the therapist's roster. This is consistent and deterministic per therapist.

Alternatively, fetch from `profiles` table `full_name` — but that may not be set either. 

Best approach: In `Therapist.tsx`'s `fetchData`, when `profileData[0].nickname` is null, use a fallback of `'Client ${i+1}'` using the index from the loop. Store this as a generated nickname so it's consistent across all components.

### 6 — Streak counter counts after 24+ hours visit
Current `calculateStreak` allows `daysSinceLast <= 1` (today OR yesterday). This is correct — a streak is maintained if user logged yesterday. The user wants the streak to count after visiting after 24 hours.

The actual issue is the streak resets if you don't check in "today". If you check in at 11pm on Monday and 1am on Wednesday, that's 2 calendar days gap → streak resets. This is correct behavior.

**What the user likely means**: The streak counter currently only counts check-ins from the `checkIns` array (from `get_dashboard_data`). But the streak should count ANY platform activity (visits, reflections, skills), not just check-ins.

Looking at `useActivityFeed.ts`, `calculateGeneralStreak` tracks all activity types. The dashboard `CheckInStreak` uses `calculateStreak` only on `checkIns` data. 

**Fix A**: The `DashboardGreeting` passes only `checkIns` to `CheckInStreak`. We need to also track when users simply visit/use the platform.

**Fix B**: In `CheckIn.tsx`, the streak is already calculated from `allCheckIns` (fetched fresh, no 90-day limit there). But `DashboardGreeting` gets `checkIns` from `useDashboardData` (90-day window — already fixed).

The real fix is: record a `last_active_at` timestamp when user visits, and count that as streak-eligible activity. The `Activity & Streak` hub (`/activity`) uses `useActivityFeed` which counts all activity types already.

**Practical fix**: Ensure the `DashboardGreeting`'s `CheckInStreak` uses the full 90-day window (already done via migration). But also update `streakUtils.ts` to handle the case where `daysSinceLast === 1` correctly across timezone boundaries by using UTC-normalized dates.

The timezone issue: `new Date().toDateString()` returns local timezone. Comparing with `new Date(created_at)` which is UTC can cause off-by-one errors. Fix: normalize both to UTC date string for comparison.

## Files to Change

| File | Change |
|---|---|
| DB Migration (new) | Triggers for risk_flag → therapist notification, assignment → client notification, message → recipient notification |
| `src/lib/exportPDF.ts` (NEW) | PDF generation utility using jsPDF |
| `src/components/therapist/TherapistWorkspace.tsx` | Add Export PDF button + Sessions sub-tab showing video sessions for selected client |
| `src/components/therapist/TherapistHeader.tsx` | Add `MessageNotificationBell` for therapist-specific alerts |
| `src/components/notifications/MessageNotificationBell.tsx` | Handle `new_assignment`, `risk_flag` notification types with correct labels/navigation |
| `src/pages/MyTherapist.tsx` | Add Sessions tab using `useVideoSessions` showing upcoming/past sessions |
| `src/pages/Therapist.tsx` | Fix client name fallback logic (use indexed "Client 1", "Client 2" etc.) |
| `src/lib/streakUtils.ts` | Timezone-safe date comparison fix |

## Implementation Details

### PDF Export (`src/lib/exportPDF.ts`)
```ts
import jsPDF from 'jspdf';
export function exportWorkspacePDF({ clientName, goals, milestones, observations, sessionNotes }: ...) {
  const doc = new jsPDF();
  // Header
  doc.setFontSize(18);
  doc.text('Client Session Summary', 20, 20);
  doc.setFontSize(12);
  doc.text(`Client: ${clientName}`, 20, 35);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 45);
  // Goals section
  // Session notes section
  // Observations section (marked CONFIDENTIAL)
  doc.save(`session-summary-${clientName}-${date}.pdf`);
}
```

### Sessions sub-tab in Workspace
Add `'sessions'` to the sub-nav options in `TherapistWorkspace.tsx`. When active:
```tsx
import { useVideoSessions } from '@/hooks/useVideoSessions';
const { sessions, upcomingSessions, cancelSession, getJitsiUrl } = useVideoSessions({ therapistClientId: selectedTCId });
// Render VideoSessionCard for each session
// Show "Schedule Session" button that opens ScheduleVideoModal
// Show "Mark Complete + Add Notes" for expired sessions
```

### Risk alert badge in TherapistHeader
Add `MessageNotificationBell` (already in `/components/notifications`) to `TherapistHeader.tsx`.
The bell already queries `message_notifications` and uses Supabase Realtime — therapist will get real-time alerts once the DB trigger is in place.

### Streak UTC fix
```ts
// In calculateStreak and calculateGeneralStreak:
// Change: new Date(c.created_at).toDateString()
// To: normalised UTC date string
function toUTCDateStr(d: Date) {
  return `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`;
}
// Use getUTCFullYear/Month/Date throughout for consistent comparisons
```

### Client name fix in Therapist.tsx
In `fetchData` loop:
```ts
// Replace:
const clientProfile = profileData?.length ? { nickname: profileData[0].nickname } : { nickname: null };
// With:
const idx = clientsData.indexOf(client);
const fallbackName = `Client ${idx + 1}`;
const clientProfile = profileData?.length 
  ? { nickname: profileData[0].nickname || fallbackName } 
  : { nickname: fallbackName };
```
