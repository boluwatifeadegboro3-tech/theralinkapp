

## Simplify Therapist Portal — "Everything in One Place"

The current therapist portal has 7 sidebar views (Dashboard, Clients, Activity, Insights, Tasks, Admin, Settings). Most features already exist but are scattered. The user wants the 4 core priorities front-and-center with everything else accessible but not in the way.

### Architecture: Reduce from 7 to 5 sidebar views

```text
Current (7 views)          →  New (5 views)
─────────────────             ──────────────
Dashboard                  →  Dashboard (enhanced)
Clients                    →  Clients (enhanced — add workspace inline)
Activity                   →  (merged into Clients)
Insights                   →  (session prep moved to Clients; insights merged into Dashboard)
Tasks                      →  Tasks (keep)
Admin                      →  Admin (keep, bottom section)
Settings                   →  Settings (keep, bottom section)
```

### Sidebar: Cleaner, grouped navigation

```text
MAIN
  Dashboard     (overview + insights)
  Clients       (list + detail + notes + session prep + between-session)
  Tasks         (follow-ups & reminders)

MANAGE
  Admin
  Settings
```

### View-by-view changes

**1. Dashboard — "What needs my attention today"**
- Keep: Greeting, StatsGrid, ClientListTable (quick overview), TodaysFocusPanel
- Add: PracticeInsightsGrid (moved from Insights view) below the main grid
- Add: CaseloadHealth widget
- Remove: Nothing, just consolidate insights here

**2. Clients — "Everything about my clients, one place"**
This becomes the power view. Currently it's just a filterable client list. We enhance it:
- Keep: Client list with search/filter, invite, pending clients
- Add: **Tabbed client detail area** — when a client is selected from the list, show an inline panel (not just a sheet) with tabs:
  - **Overview** — mood trend, engagement, risk flags, last check-in, next session
  - **Session Prep** — AI summary (moved from Insights view)
  - **Notes** — SessionNotesEditor + SessionNotesHistory (moved from Workspace)
  - **Between Sessions** — check-ins, reflections, assignments for this client
  - **Goals & Observations** — treatment goals, milestones (moved from Workspace)
- This replaces the current `ClientDetailSheet` (slide-over) with inline content, and absorbs the `TherapistWorkspace`, `BetweenSessionActivity`, and `SessionPrepTab` functionality

**3. Tasks — Keep as-is**
- TherapistTaskManager already handles follow-ups, reminders, and auto-suggested actions

**4. Admin & Settings — Keep, move to bottom group in sidebar**

### Files to modify

| File | Change |
|---|---|
| `src/components/therapist/TherapistSidebar.tsx` | Restructure nav: 3 main items + 2 manage items with visual separator |
| `src/pages/Therapist.tsx` | Remove `activity` and `insights` cases; merge their content into `dashboard` and `clients` views |
| `src/components/therapist/ClientsTab.tsx` | Add inline client detail panel with tabs (Overview, Prep, Notes, Between Sessions, Goals) when a client is selected — replace sheet with inline split layout |
| `src/components/therapist/index.ts` | Update exports |
| `src/components/therapist/types.ts` | No change needed |

### Design principles applied
- No new pages or routes — everything stays at `/therapist`
- Mobile: client detail tabs stack vertically; sidebar stays collapsible
- Clicking a client in the list shows their detail inline (split view on desktop, full view on mobile)
- Session prep, notes, and workspace content all accessible from the same client context
- The `ClientDetailSheet` remains available as a quick-peek option from the Dashboard's ClientListTable

### What this achieves
The user's 4 priorities mapped:
1. **Client overview dashboard** → Dashboard view (stats + who needs attention)
2. **Between-session tracking** → Clients view > Between Sessions tab
3. **Session prep summary** → Clients view > Session Prep tab  
4. **Simple notes system** → Clients view > Notes tab

Everything in one place. No hunting through 7 sidebar items.

