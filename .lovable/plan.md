

## Therapist Console Restructure — Command Center Layout

The user wants to restructure the Therapist Console from the current "dashboard + tabs" layout into a focused command center that answers: **"What needs my attention right now?"**

### Current State
- Two-column layout (8/4 grid) with hero, stats, triage list, client table, quick actions in main area
- Sidebar: appointments, session prep quick access, radar, caseload health, insights
- Secondary tabs below the fold: Assignments, Insights, Session Prep, Workspace, Moderation, Verification, Subscription
- Many components competing for attention

### Target State
A clean left-sidebar navigation with a focused main dashboard that surfaces only what matters.

---

### Architecture

```text
┌──────────────┬──────────────────────────────────────────────────┐
│              │  TOP KPI ROW (4 color-coded cards)              │
│  LEFT NAV    │  Active Clients | Needs Attention | Pending     │
│              │  Reflections | Upcoming Sessions                │
│  Dashboard   ├──────────────────────────────────────────────────┤
│  Clients     │  CLIENT PRIORITY TABLE (main section)           │
│  Activity    │  Client | Status | Last Check-in | Mood | Next  │
│  Insights    │  Session | Action                               │
│  Tasks       │  Row click → client detail sheet                │
│  Admin       ├──────────────────────────────────────────────────┤
│  Settings    │  TODAY'S FOCUS (right panel on desktop,          │
│              │  or below on mobile)                             │
│              │  • Today's sessions                              │
│              │  • Clients needing response                      │
│              │  • Missed check-ins                              │
│              │  • New reflections                               │
└──────────────┴──────────────────────────────────────────────────┘
```

---

### Implementation Plan

#### 1. Create Left Sidebar Navigation
**New file**: `src/components/therapist/TherapistSidebar.tsx`

Using shadcn `Sidebar` component with minimal nav items:
- Dashboard, Clients, Between-Session Activity, Insights, Tasks, Admin, Settings
- Collapsible icon mode on desktop, offcanvas on mobile
- Clean outline icons, forest green active state

#### 2. Create Therapist Layout Shell
**New file**: `src/components/therapist/TherapistLayout.tsx`

Wraps `SidebarProvider` + sidebar + main content area. Replaces the current inline layout in `Therapist.tsx`. Each nav item maps to a sub-view rendered in the main area (using local state, not routes — keeps URL as `/therapist`).

#### 3. Restructure Dashboard View (default view)
**Modified**: `src/pages/Therapist.tsx`

The main dashboard becomes a focused command center with three sections:

**a) Top KPI Row** — Rework `TherapistStatsGrid` to show 4 cards:
- Active Clients (count, green)
- Clients Needing Attention (count, red/yellow)  
- Pending Reflections (count from assignments with status pending)
- Upcoming Sessions (count this week)
- Color-coded dots: green=stable, yellow=review, red=urgent

**b) Client Priority Table** — Enhanced `ClientListTable`:
- Add "Next Session" column (from video sessions data)
- Add action button column ("Review", "View", "Check now" based on status)
- Remove the separate triage list — integrate priority into the table with sorting (risk first, then declining, then stable)
- Status column with colored dots and labels (Risk flag / Needs review / Stable)

**c) Today's Focus Panel** — New `TodaysFocusPanel.tsx`:
- Replaces the sidebar's scattered widgets (TodaysAppointments, OnYourRadar, etc.)
- Single right panel (desktop) or section (mobile) with:
  - Today's sessions list
  - Clients needing response (unread messages)
  - Missed check-ins (clients with no recent activity)
  - New reflections (recent check-ins with reflection text)
- Each item is clickable → opens client detail

#### 4. Clients View
When "Clients" is selected in sidebar, show the existing `ClientsTab` component (already built) with full search, filters, and client cards.

#### 5. Between-Session Activity View
**New file**: `src/components/therapist/BetweenSessionActivity.tsx`

Shows for all clients (or filterable per client):
- Assigned reflections (from `therapist_assignments`)
- Check-in responses (recent check-ins)
- Missed responses (assigned but not completed)
- Engagement history summary

Uses existing data already fetched in `Therapist.tsx`.

#### 6. Insights View
Renders existing `TherapistInsightDashboard` + `WeeklyInsightsSummary` + `CaseloadHealth`. Practice-level stats: engagement rate, improvement %, drop risk, session effectiveness.

#### 7. Tasks View
**New file**: `src/components/therapist/TherapistTaskManager.tsx`

Simple checkbox task list:
- Auto-populated from: clients needing follow-up, unreviewed check-ins, upcoming session preps
- Manual task creation
- Stored in localStorage initially (no new DB table needed)

#### 8. Admin View
Combines existing: `TherapistSubscriptionCard`, `CredentialSubmissionForm`, `VerificationStatus`. Clean and minimal.

#### 9. Settings View
Placeholder for future: availability manager, notification preferences.

#### 10. Visual Polish
- White background, soft grey cards, emerald green highlights
- Muted typography, outline icons only
- Rounded corners (rounded-2xl), very subtle shadows
- Inter font (already in use)
- Lots of white space

---

### Files Changed

| File | Action |
|---|---|
| `src/components/therapist/TherapistSidebar.tsx` | NEW — Left sidebar navigation |
| `src/components/therapist/TherapistLayout.tsx` | NEW — Layout shell with SidebarProvider |
| `src/components/therapist/TodaysFocusPanel.tsx` | NEW — "Today's Focus" right panel |
| `src/components/therapist/BetweenSessionActivity.tsx` | NEW — Between-session tracking view |
| `src/components/therapist/TherapistTaskManager.tsx` | NEW — Simple task checklist |
| `src/components/therapist/TherapistAdminView.tsx` | NEW — Admin section (subscription, verification) |
| `src/pages/Therapist.tsx` | MAJOR REWRITE — Use TherapistLayout, render views based on sidebar selection |
| `src/components/therapist/TherapistStatsGrid.tsx` | UPDATE — Add pending reflections + upcoming sessions, color coding |
| `src/components/therapist/ClientListTable.tsx` | UPDATE — Add Next Session column, action buttons, priority sorting |
| `src/components/therapist/index.ts` | UPDATE — Export new components |

### What Gets Removed/Simplified
- `GreetingHero` — replaced by a simple "Good morning, Name" text line in the dashboard header area
- `HowItWorksSection` — removed from dashboard (move to Settings or remove entirely)
- `QuickActionsBar` — actions move into sidebar nav + contextual buttons
- Scattered sidebar widgets (OnYourRadar, CaseloadHealth, TherapistInsightsCard, SessionPrepQuickAccess) — consolidated into Today's Focus panel and Insights view
- Tab-based secondary navigation — replaced by sidebar navigation

### What Stays
- `ClientDetailSheet` — unchanged, opens on row click
- `ChatDrawer` + `ScheduleVideoModal` — unchanged
- `SessionPrepTab` — accessible from sidebar under "Insights" or client detail
- `ModerationTab` — accessible under Admin
- All existing data fetching logic — reused

