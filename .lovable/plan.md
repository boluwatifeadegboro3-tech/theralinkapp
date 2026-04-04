

## Restructure Therapist Console to Match Reference Design

The reference image shows a polished SaaS-style therapist dashboard with a left sidebar, greeting hero, client overview stats, "Requiring Attention" list, "Today's Appointments", and an "On Your Radar" sidebar. Here's the plan to restructure the console to match this design and incorporate all 5 requested enhancements.

---

### Layout Overhaul

**Current**: Single-column vertical stack with sticky header, stats grid, triage list, client table, insights, activity feed, then tabs.

**New**: Two-panel layout on desktop — main content area (left ~70%) + sidebar (right ~30%). Left sidebar navigation is out of scope (the app already uses top nav + mobile bottom nav, which is fine).

---

### New Sections & Components

#### 1. Hero Banner (top of main area)
- Greeting: "Good morning, [Name]"  
- Subtitle: "Track your clients' engagement between sessions and make your therapy delivery more efficient."
- Illustration on right (decorative SVG or the existing therapy room image, stylized)

#### 2. Client Overview Cards (replaces TherapistStatsGrid)
Rename to use **therapist language**:
- "Clients Engaged This Week" (not "Active Clients")
- "Check-Ins Logged" → "Client Reflections Submitted"
- "Journal Entries Completed" → "Journal Reflections"
- "Exercises Done" → "Exercises Completed"

Four stat cards in a row, each with a large number and descriptive label.

#### 3. "Requiring Attention" Section (replaces ClientTriageList)
Redesigned to match the reference:
- Each row: Avatar placeholder, client name, time since last activity, status badges (Low / Inactive / Disconnected)
- Activity summary beneath each name
- Color-coded status tags

#### 4. "On Your Radar" Sidebar Panel (NEW)
Right sidebar showing recent notable client activity:
- Client name, activity type (Journal update, Check-in), time ago
- Tags: "Low Mood", "Skipped Homework", "Higher Anxiety", "Coping Skills"
- Color-coded tag chips

#### 5. "Today's Appointments" Section (NEW)
Shows scheduled sessions for today:
- Client name, time range, session type (CBT, DBT, etc.)
- Focus notes from session prep

#### 6. Caseload Health Summary (NEW — "Therapist Insights")
A card showing:
- X Active, X Improving, X At Risk, X Disengaged
- Weekly insight bullets: "3 clients improved mood scores", "2 clients disengaging", "Anxiety themes increasing", "Reflection completion: 68%"

#### 7. Session Prep Panel (enhanced)
Stays in main flow but redesigned:
- Shows next client's prep automatically
- Last mood, last exercise status, key theme, suggested focus
- "Generate Full Prep" button

---

### Technical Changes

| File | Change |
|---|---|
| `src/pages/Therapist.tsx` | Restructure JSX to two-column layout; reorder sections; add Today's Appointments query; move tabs to secondary area |
| `src/components/therapist/TherapistStatsGrid.tsx` | Redesign with therapist language labels, fetch real check-in/journal/exercise counts |
| `src/components/therapist/ClientTriageList.tsx` | Redesign UI to match reference (avatars, status badges, activity summaries) |
| `src/components/therapist/OnYourRadar.tsx` (NEW) | Sidebar panel showing recent notable client events with tags |
| `src/components/therapist/TodaysAppointments.tsx` (NEW) | Shows today's scheduled video sessions with session type and focus |
| `src/components/therapist/CaseloadHealth.tsx` (NEW) | Caseload overview: Active/Improving/At Risk/Disengaged counts |
| `src/components/therapist/TherapistInsightsCard.tsx` (NEW) | Weekly intelligence bullets derived from client data |
| `src/components/therapist/SessionPrepPreview.tsx` | Enhanced to show structured fields (last mood, exercise status, key theme, suggested focus) |
| `src/components/therapist/TherapistHeader.tsx` | Add search, mail, notification, and profile icons to match reference header |
| `src/components/therapist/GreetingHero.tsx` (NEW) | Hero banner with greeting, subtitle, and decorative illustration |

### Data Requirements
- Today's appointments: query `therapist_client_video_sessions` for today's date
- Journal/exercise counts: query via existing RPC functions (`get_client_checkins_for_therapist`, `get_client_tool_usage_for_therapist`)
- No new database tables needed — all data derives from existing tables

### Wording Changes (Therapist Language)
- "Active Clients" → "Clients Engaged This Week"
- "Check-ins logged" → "Client Reflections Submitted"  
- "Journal entries" → "Journal Reflections"
- "Needs Attention" → "Requiring Attention"
- "Engagement" → "Client Engagement This Week"

