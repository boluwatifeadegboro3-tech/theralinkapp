
# Fix All Identified Gaps

## Overview

This plan addresses all 5 gaps identified in the previous analysis. No database changes are needed -- everything uses existing data and client-side logic.

---

## 1. Fix Journal Page Routing (Bug Fix)

The Journal page (`src/pages/Journal.tsx`) exists but is not registered in the router, making it inaccessible.

**Changes:**
- **`src/App.tsx`**: Add lazy import for Journal and add route `{ path: "/journal", element: <Journal /> }`
- **`src/components/dashboard/DashboardGreeting.tsx`**: Add a "View Journal" link below the greeting subtitle so users can discover the page
- **`src/pages/Dashboard.tsx`**: Optionally add a Journal quick-link in the insights row

---

## 2. Add CSV Data Export (Profile Page)

Users can already generate PDF reports but cannot export raw data. Add a CSV export option next to the existing PDF report generator on the Profile page.

**Changes:**
- **New file: `src/components/reports/DataExportButton.tsx`**: A button component that fetches the user's check-ins from the database and generates a CSV file with columns: date, mood, stress, reflection, feeling_tags. Uses the browser's native download mechanism (Blob + URL.createObjectURL).
- **`src/pages/Profile.tsx`**: Add the `DataExportButton` component inside the Progress Report section, alongside the existing PDF generator.

---

## 3. Add Check-In Streak Counter on Dashboard

A streak calculation already exists in `src/pages/CheckIn.tsx` (`calculateStreak` function). Extract it and display it on the dashboard.

**Changes:**
- **New file: `src/components/dashboard/CheckInStreak.tsx`**: A compact streak badge component that shows a flame icon with the current streak count (e.g., "5-day streak"). Shows milestone celebrations at 7, 14, 30, 60 days. Shows "Start your streak" prompt when streak is 0.
- **`src/hooks/useDashboardData.ts`**: The dashboard already fetches check-ins. The streak is calculated client-side from existing data -- no new queries needed.
- **`src/components/dashboard/DashboardGreeting.tsx`**: Display the `CheckInStreak` badge inline with the greeting, right below the status text.
- **`src/pages/Dashboard.tsx`**: Pass check-ins data to the greeting component so it can calculate the streak.

---

## 4. Add In-App Feedback Button

Add a small floating feedback button that lets users submit bug reports or feature suggestions. Store feedback in a new simple database table.

**Changes:**
- **Database migration**: Create a `user_feedback` table with columns: `id`, `user_id`, `feedback_type` (bug/suggestion/other), `message`, `page_url`, `created_at`. Add RLS policy so users can insert their own feedback and admins can read all.
- **New file: `src/components/FeedbackButton.tsx`**: A floating action button (bottom-right, above the mobile nav) that opens a small dialog with:
  - Type selector (Bug Report / Feature Suggestion / Other)
  - Text area for the message
  - Auto-captures the current page URL
  - Submit button that inserts into `user_feedback`
  - Shows a toast on success
- **`src/App.tsx`** (RootLayout): Add `FeedbackButton` component so it appears on all authenticated pages.

---

## 5. Journal Link in Navigation

Make the Journal discoverable beyond just the dashboard link.

**Changes:**
- **`src/pages/Dashboard.tsx`**: Add a small "Journal" card/link in the dashboard layout near the check-in card, so users who have check-in history can easily access their journal.

---

## Technical Details

### CSV Export (`DataExportButton.tsx`)
```typescript
// Fetches check-ins, maps to CSV rows, triggers download
const exportCSV = async () => {
  const { data } = await supabase
    .from('check_ins')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });
  
  const csv = convertToCSV(data);
  const blob = new Blob([csv], { type: 'text/csv' });
  // trigger download...
};
```

### Streak Calculation (reuse from CheckIn.tsx)
The existing `calculateStreak` function will be extracted into a shared utility (`src/lib/streakUtils.ts`) and used by both the CheckIn page and the Dashboard streak badge.

### Feedback Table Migration
```sql
CREATE TABLE public.user_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  feedback_type text NOT NULL DEFAULT 'other',
  message text NOT NULL,
  page_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.user_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own feedback"
  ON public.user_feedback FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own feedback"
  ON public.user_feedback FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all feedback"
  ON public.user_feedback FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));
```

### New Files
- `src/lib/streakUtils.ts` -- shared streak calculation function
- `src/components/dashboard/CheckInStreak.tsx` -- streak badge for dashboard
- `src/components/reports/DataExportButton.tsx` -- CSV export button
- `src/components/FeedbackButton.tsx` -- floating feedback dialog

### Modified Files
- `src/App.tsx` -- add Journal route + FeedbackButton
- `src/pages/Dashboard.tsx` -- pass check-ins to greeting, add journal link
- `src/components/dashboard/DashboardGreeting.tsx` -- show streak badge
- `src/pages/Profile.tsx` -- add DataExportButton
- `src/pages/CheckIn.tsx` -- import shared streak utility instead of local function
- `src/i18n/locales/en/dashboard.json` -- add streak and journal translation keys
