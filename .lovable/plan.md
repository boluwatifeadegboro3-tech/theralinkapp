

## Clinical Control Panel — Refined to Spec

The current dashboard already has the right sections in the right order. The changes needed are refinements to match the detailed spec: header cleanup, status tags on clients, session prep previews on the main page, filter tabs on the client list, and a "Therapist Weekly Summary" addition.

### Changes

#### 1. Header — add search + profile
**File**: `src/components/therapist/TherapistHeader.tsx`
- Add a search input (searches clients by name, collapses to icon on mobile)
- Keep notification bell
- Add profile avatar/icon linking to `/settings`
- Remove the "Back to dashboard" button and the "+" dropdown (quick actions live in the main page now)
- Clean, minimal: Logo left, Search + Notifications + Profile right

#### 2. Stats Grid — add status colors to cards
**File**: `src/components/therapist/TherapistStatsGrid.tsx`
- Minor: add emoji indicators (⚠️ for attention, ↔️ for stable) matching the spec
- Keep the existing 4-card layout (already matches spec)

#### 3. Needs Attention — add "View client" button + highlight background
**File**: `src/components/therapist/ClientTriageList.tsx`
- Add light warning background (`bg-amber-50/50 dark:bg-amber-950/20`) to the section
- Add a "View client" button per row instead of the chevron
- Show last activity date under the reason text
- Use 🔴/🟡 colored dots (already there, keep)

#### 4. Client List — add filter tabs + status tags
**File**: `src/components/therapist/ClientListTable.tsx`
- Add filter row above table: All | Active | Needs Attention | Inactive
- Add a "Status Tag" column showing: `Stable` (green), `Monitor` (yellow), `Needs Attention` (red) — derived from mood trend + engagement + risk flags
- Keep clickable rows, search bar, existing columns

#### 5. Session Preparation preview — new section on main page
**File**: `src/components/therapist/SessionPrepPreview.tsx` (new)
- Title: "Upcoming Sessions" / "Session Preparation"
- Show top 3 clients with: name, one-line summary (mood trend + last tool completed), suggested focus area
- "Prepare session" button per client that triggers the existing `handleGenerateSessionPrep`
- This is a preview — full session prep stays in the secondary tab

#### 6. Weekly Summary card
**File**: `src/components/therapist/WeeklyInsightsSummary.tsx`
- Add a "Therapist Weekly Summary" sub-section at the bottom:
  - `X active clients`
  - `X need review`
  - `X showed improvement`
  - `X disengaged`
- Feels enterprise-ready per spec

#### 7. Quick Actions — add "Create reflection task" button
**File**: `src/components/therapist/QuickActionsBar.tsx`
- Add 4th button: "Create Reflection Task"
- Keep minimal horizontal layout

#### 8. Main page layout — insert Session Prep preview
**File**: `src/pages/Therapist.tsx`
- Insert `SessionPrepPreview` between Weekly Insights and Recent Activity (section 5 in the spec)
- Pass `activeClients` and the session prep handler
- Keep everything else in order: Overview → Attention → Clients → Insights → Session Prep → Activity → Actions

### File summary

| File | Action |
|---|---|
| `src/components/therapist/TherapistHeader.tsx` | Redesign: search + profile, remove clutter |
| `src/components/therapist/TherapistStatsGrid.tsx` | Minor: status indicators |
| `src/components/therapist/ClientTriageList.tsx` | Highlight bg, "View client" button, last activity |
| `src/components/therapist/ClientListTable.tsx` | Filter tabs + status tags |
| `src/components/therapist/SessionPrepPreview.tsx` | New: session prep preview cards |
| `src/components/therapist/WeeklyInsightsSummary.tsx` | Add weekly summary block |
| `src/components/therapist/QuickActionsBar.tsx` | Add 4th button |
| `src/pages/Therapist.tsx` | Insert SessionPrepPreview section |
| `src/components/therapist/index.ts` | Export new component |

