
# Logo, Header Branding, Feedback Visibility, and Data Export Fixes

## Overview
Four changes: update the favicon/logo image, restore "TheraLink" text in all headers, clarify feedback storage, and fix the data export format in Privacy Settings.

---

## 1. Update Favicon and Logo to the 518x518 Image

The uploaded double-hearts logo will replace the current logo file used across the entire app.

**Changes:**
- Copy `user-uploads://WhatsApp_Image_2026-02-11_at_23.44.31.jpeg` to `src/assets/theralink-logo.png` (used by the `TheralinkLogo` component everywhere)
- Also copy to `public/theralink-logo.png` (used by `index.html` for favicon, apple-touch-icon, and structured data)
- This single change automatically updates: all header logos, the favicon in browser tabs, the icon in Google search results, the PWA manifest icon, and Open Graph images

---

## 2. Restore "TheraLink" Brand Text in All Headers

The brand text "THERALINK" currently shows in headers but is hidden on mobile in some places. Update the casing to "TheraLink" everywhere and ensure it always shows (not hidden).

**Files to update (brand text casing THERALINK --> TheraLink):**
- `src/components/dashboard/DashboardHeader.tsx` -- line 37: change "THERALINK" to "TheraLink", keep `hidden sm:inline`
- `src/components/circles/CirclesHeader.tsx` -- line 15
- `src/components/moderator/ModeratorHeader.tsx` -- line 13
- `src/components/therapist/TherapistHeader.tsx` -- the brand text
- `src/components/admin/AdminHeader.tsx` -- the brand text
- `src/components/tracks/TracksHeader.tsx` -- line with "THERALINK"
- `src/pages/TherapistProfilePage.tsx` -- line 146
- `src/components/reports/ReportPreview.tsx` -- lines 36 and 281

The text styling will be `text-base font-bold` (smaller than current `text-xl` but still bold).

---

## 3. Feedback Submissions

User feedback is stored securely in the `user_feedback` database table. Currently there is 1 submission in the system. Feedback is accessible to admin users. No code changes needed here -- just confirming the data is stored and accessible via the admin role's RLS policy.

---

## 4. Fix "Export My Data" in Privacy Settings -- Remove JSON, Use CSV

The "Export My Data" button in Privacy Settings (`src/components/settings/PrivacySettings.tsx`) currently exports a JSON file. Change it to export a human-readable CSV file instead.

**Changes to `src/components/settings/PrivacySettings.tsx`:**
- Convert the export data (profile, check-ins, module completions, feedback, circle memberships, bookmarks) into a multi-section CSV format
- Change the file extension from `.json` to `.csv`
- Change the MIME type from `application/json` to `text/csv`

---

## 5. Remove the "Export CSV" Button from Profile Page

The separate `DataExportButton` (CSV export of just check-ins) on the Profile page will be removed since the Privacy Settings export now covers all data in CSV format.

**Changes:**
- `src/pages/Profile.tsx` -- remove the `DataExportButton` import and usage
- `src/components/reports/DataExportButton.tsx` -- delete this file
- `src/components/reports/index.ts` -- remove the export if referenced

---

## Technical Details

### Files Modified
- `src/assets/theralink-logo.png` -- replaced with new 518x518 logo
- `public/theralink-logo.png` -- replaced with new 518x518 logo
- `src/components/dashboard/DashboardHeader.tsx` -- brand text casing
- `src/components/circles/CirclesHeader.tsx` -- brand text casing
- `src/components/moderator/ModeratorHeader.tsx` -- brand text casing
- `src/components/therapist/TherapistHeader.tsx` -- brand text casing
- `src/components/admin/AdminHeader.tsx` -- brand text casing
- `src/components/tracks/TracksHeader.tsx` -- brand text casing
- `src/pages/TherapistProfilePage.tsx` -- brand text casing
- `src/components/reports/ReportPreview.tsx` -- brand text casing
- `src/components/settings/PrivacySettings.tsx` -- JSON to CSV export
- `src/pages/Profile.tsx` -- remove DataExportButton

### Files Deleted
- `src/components/reports/DataExportButton.tsx`
