

## Clinical Control Panel — Therapist Dashboard Rebuild

The current dashboard structure is: Header → Greeting → Stats Grid → Subscription Banner → Tabs (Clients, Assignments, Insights, etc). This buries the most important information (who needs attention) inside a tab, behind filters.

The new structure follows the user's clinical hierarchy — no tabs on the main view. Everything a therapist needs is visible on one scrollable page.

### New layout (top to bottom)

```text
┌─────────────────────────────────┐
│ HEADER (existing, no change)    │
├─────────────────────────────────┤
│ GREETING + DATE (slim, 1 line)  │
├─────────────────────────────────┤
│ 4 OVERVIEW CARDS (2x2 grid)    │
│ Clients | Needs Attention       │
│ Mood Trend | Engagement Rate    │
├─────────────────────────────────┤
│ NEEDS ATTENTION (list)          │
│ Sarah → Mood declined           │
│ James → No activity 6 days      │
├─────────────────────────────────┤
│ CLIENT LIST (table-style)       │
│ Name | Status | Mood | Last     │
│ Activity | Engagement           │
│ (clickable rows)                │
├─────────────────────────────────┤
│ THIS WEEK'S INSIGHTS (summary)  │
│ 5 improved, 2 anxiety spikes... │
├─────────────────────────────────┤
│ RECENT ACTIVITY (feed)          │
│ Sarah completed reflection...   │
├─────────────────────────────────┤
│ QUICK ACTIONS (3 buttons)       │
│ Invite | Assign | Reports       │
├─────────────────────────────────┤
│ [tabs for secondary views]      │
│ Assignments | Workspace | More  │
└─────────────────────────────────┘
```

### Changes by file

**1. `src/pages/Therapist.tsx`** — Major restructure
- Replace the current greeting + stats + tabs-first layout with the 6-section clinical layout
- Sections 1-6 render as the **default view** (no tab needed)
- Existing tabs (Assignments, Insights, Session Prep, Workspace, Moderation, Verification, Subscription) move below into a secondary nav area
- The "clients" tab content is replaced by the inline client list + needs attention sections

**2. `src/components/therapist/TherapistStatsGrid.tsx`** — Redesign to 4 cards
- Remove "unread messages" and "sessions this week" stats
- Keep: Active Clients, Needs Attention, Average Mood Trend (text: "Stable"/"Improving"/"Declining"), Engagement Rate (percentage)
- Each card: colored status dot (green/yellow/red) + big value + label
- 2x2 grid on mobile, 4-col on desktop

**3. `src/components/therapist/ClientTriageList.tsx`** — Simplify
- Remove the card wrapper, make it a clean section with heading
- Each row: Name → reason (one line), clickable
- Status dot per row (red/yellow)
- Max 5 items, "View all" link if more

**4. New: `src/components/therapist/ClientListTable.tsx`** — Simple table
- Columns: Name | Status dot | Mood trend arrow | Last activity (relative) | Engagement (High/Med/Low)
- Clickable rows open detail sheet
- On mobile: simplified 2-column (Name + status, Mood + activity)
- Search bar above the table

**5. New: `src/components/therapist/WeeklyInsightsSummary.tsx`** — Intelligence card
- Compute from existing activeClients data:
  - Clients with mood improving
  - Clients with anxiety/stress spikes
  - Clients with low engagement
  - Most-used tool (if available from assignments)
- Render as a clean list of bullet points with icons

**6. New: `src/components/therapist/RecentActivityFeed.tsx`** — Activity feed
- Pull from existing client data (last check-ins, assignment completions)
- Show 5 most recent items: "Sarah completed reflection exercise", "James missed check-in"
- Simple vertical list with timestamps

**7. New: `src/components/therapist/QuickActionsBar.tsx`** — 3 buttons
- Invite Client, Assign Tool, View Reports
- Minimal horizontal row

### Technical details
- No database changes needed — all data already available from existing `activeClients`, `assignments`, and enriched client data
- Engagement rate = percentage of active clients with engagement level "high" or "medium"
- Average mood trend = majority trend across active clients
- Recent activity derived from `lastCheckIn` timestamps and assignment status changes
- The existing tabs (Assignments, Insights, etc.) remain accessible but move below the main clinical view

### Files summary
| File | Action |
|---|---|
| `src/pages/Therapist.tsx` | Major restructure — clinical layout |
| `src/components/therapist/TherapistStatsGrid.tsx` | Redesign to 4 focused cards |
| `src/components/therapist/ClientTriageList.tsx` | Simplify to clean list |
| `src/components/therapist/ClientListTable.tsx` | New — simple client table |
| `src/components/therapist/WeeklyInsightsSummary.tsx` | New — weekly intelligence |
| `src/components/therapist/RecentActivityFeed.tsx` | New — activity feed |
| `src/components/therapist/QuickActionsBar.tsx` | New — action buttons |
| `src/components/therapist/index.ts` | Export new components |

