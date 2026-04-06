

## Therapist Console Polish — 7 Targeted Fixes

### 1. Fix Footer Covering Content
The `MobileBottomNav` overlaps content on the Therapist page. Add bottom padding (`pb-24`) to the main content area in `TherapistLayout.tsx` so nothing gets hidden behind the fixed bottom nav.

**File**: `src/components/therapist/TherapistLayout.tsx`

---

### 2. Update Therapist Onboarding Tour
Rewrite the tour steps in `TherapistOnboardingTour.tsx` to match the new Command Center layout (sidebar nav, dashboard KPIs, Today's Focus, Between-Session Activity, Insights, Tasks). Currently references old tabs like "Clients tab" and "Insights tab" which no longer exist.

**File**: `src/components/therapist/TherapistOnboardingTour.tsx`
- Step 1: Welcome (keep)
- Step 2: Dashboard — KPI row + Client Priority Table
- Step 3: Today's Focus — sessions, alerts, missed check-ins
- Step 4: Between-Session Activity — reflections, engagement tracking
- Step 5: Session Prep — AI summaries under Insights
- Step 6: You're all set (keep)

---

### 3. Replace SidebarTrigger Icon
The `PanelLeft` icon in the sidebar trigger doesn't communicate "menu" well. Replace it with a `Menu` icon in `TherapistLayout.tsx` (using a custom button instead of `SidebarTrigger` or passing children to override the icon).

**File**: `src/components/therapist/TherapistLayout.tsx`

---

### 4. Simplify Invite Client Dialog — Email Only
Remove the Link and QR Code tabs. Keep only the Email invitation flow. Remove `Tabs`, `TabsList`, `TabsContent`, the link generation logic, QR code rendering, and the `copied`/`inviteLink` state.

**File**: `src/components/therapist/InviteClientDialog.tsx`

---

### 5. Rebuild Insights View — 4 Actionable Cards
Replace the current analytics-heavy `TherapistInsightDashboard` + `WeeklyInsightsSummary` + `CaseloadHealth` in the Insights view with a clean 2×2 grid of 4 cards:

1. **Clients Needing Attention** — count + breakdown (missed check-ins, declining mood, overdue sessions) + "View clients" button
2. **Engagement Health** — single percentage + trend arrow + one-line explanation
3. **Progress Overview** — Improving / Stable / Needs Review counts with a simple colored bar
4. **Between-Session Activity** — Reflections completed, missed check-ins, avg response time this month

Keep `SessionPrepTab` and the existing `TherapistInsightDashboard` accessible via a "Detailed Client Insights" expandable section below for power users, but collapsed by default.

**File**: `src/pages/Therapist.tsx` (insights case), new `src/components/therapist/PracticeInsightsGrid.tsx`

---

### 6. Add Therapist Settings
Replace the placeholder Settings view with actual content:
- **Profile**: Link to edit therapist bio, specialties, hourly rate, avatar
- **Availability**: Toggle `therapist_available` on/off
- **Notifications**: Toggles for missed check-in alerts, new reflection alerts, session reminders (localStorage for now)

**File**: `src/pages/Therapist.tsx` (settings case), new `src/components/therapist/TherapistSettingsView.tsx`

---

### 7. Reduce Dashboard Overwhelm
- Remove `SubscriptionStatusBanner` from the dashboard view (move to Admin)
- Remove `CreateAssignmentDialog` button from dashboard (available in Clients view)
- Keep dashboard to: greeting → KPI row → client table → Today's Focus panel. Nothing else.

**File**: `src/pages/Therapist.tsx` (dashboard case)

---

### Files Summary

| File | Action |
|---|---|
| `src/components/therapist/TherapistLayout.tsx` | Add bottom padding, replace sidebar trigger icon |
| `src/components/therapist/TherapistOnboardingTour.tsx` | Rewrite tour steps for Command Center |
| `src/components/therapist/InviteClientDialog.tsx` | Remove Link/QR tabs, email only |
| `src/components/therapist/PracticeInsightsGrid.tsx` | NEW — 4-card actionable insights grid |
| `src/components/therapist/TherapistSettingsView.tsx` | NEW — Settings with profile, availability, notifications |
| `src/pages/Therapist.tsx` | Simplify dashboard, rebuild insights view, wire settings |

