

# Plan: Therapist Reapply, Qualifications Display, Search UX, FeatureInfo Fix, and Circle Join Meeting

This plan covers five user-facing issues.

---

## 1. Therapist Reapply After Rejection

**Current state**: When a therapist application is rejected, the BecomeTherapist page shows "Application Not Approved" with no way to reapply. The RLS policies allow INSERT but not DELETE/UPDATE for users on `therapist_applications`.

**Fix**:
- **Database migration**: Add a DELETE policy so users can remove their own rejected applications:
  ```sql
  CREATE POLICY "Users can delete own rejected applications"
    ON public.therapist_applications FOR DELETE
    USING (auth.uid() = user_id AND status = 'rejected');
  ```
- **src/pages/BecomeTherapist.tsx**: Add a "Reapply" button inside the rejected status card. On click, delete the old application row, clear `existingApplication` state, and show the form.

---

## 2. Therapist Qualifications in Marketplace (No Overlay)

**Current state**: Clicking a therapist card opens a Dialog (overlay modal) showing bio, specialties, rate, and reviews. No credentials/qualifications are shown. The user wants no overlay -- a clean inline UX instead.

**Fix**:
- **Remove TherapistProfile dialog**: Replace the modal approach with inline navigation. Clicking a therapist card navigates to `/therapists/:id` (a new dedicated page).
- **Create src/pages/TherapistProfilePage.tsx**: A full-page therapist profile showing:
  - Avatar, name, verified badge, rate, availability
  - Specialties
  - Bio
  - **Qualifications section**: Fetch from `therapist_credentials` (public fields only -- license type, license state, degree, institution, additional certifications). Create a public view or use existing data from `therapist_applications_safe`.
  - Reviews (reuse `TherapistReviews` component)
  - Connection action (request/pending/active status)
- **Database**: Create a `therapist_credentials_public` view exposing only non-sensitive fields (license_type, license_state, degree, institution, additional_certifications, status) for verified therapists:
  ```sql
  CREATE VIEW therapist_credentials_public WITH (security_barrier = true, security_invoker = on) AS
  SELECT therapist_user_id, license_type, license_state, degree, institution,
         additional_certifications, status
  FROM therapist_credentials
  WHERE status = 'approved';
  ```
- **Update routing**: Add the `/therapists/:id` route in `App.tsx`.
- **src/pages/TherapistMarketplace.tsx**: Change `onClick` to navigate to `/therapists/${therapist.id}` instead of opening a modal. Remove the `TherapistProfile` dialog import.

---

## 3. Lazy-Load Search Results (Only After Click)

**Current state**: The marketplace auto-fetches all therapists on page load and shows a loading spinner. The user wants results to appear only after the user actively initiates a search.

**Fix**:
- **src/pages/TherapistMarketplace.tsx**: Add a `hasSearched` state (default `false`). Show a landing/prompt view ("Search for a therapist to get started") until the user clicks a Search button or presses Enter.
- **src/hooks/useTherapistMarketplace.ts**: Add an `enabled` option. When `false`, skip the fetch entirely. The marketplace page passes `enabled: hasSearched`.
- Add a visible "Search" button next to the input. Clicking it or pressing Enter sets `hasSearched = true` and triggers the fetch.

---

## 4. FeatureInfo Tooltips Working Properly

**Current state**: `FeatureInfo` uses Radix Tooltip which requires hover -- on mobile (62% of users), hover tooltips don't work reliably.

**Fix**:
- **src/components/ui/feature-info.tsx**: Replace the Tooltip-only approach with a Popover fallback for touch devices. Use Radix Popover (already installed) which responds to tap/click. Wrap the component to use Tooltip on desktop and Popover on mobile, or simply switch to Popover everywhere (click-to-show works on both desktop and mobile).

---

## 5. Join Meeting Button After Joining Circle

**Current state**: The `CircleCard` already shows a "Join Meeting" button when `memberStatus === 'active'` and `meetingLink` exists. The meeting link is fetched via `get_circle_meeting_link` RPC. The issue is likely that meeting links are not being fetched immediately after joining -- the `meetingLinks` state isn't refreshed.

**Fix**:
- **src/pages/Circles.tsx**: After a successful join (when status becomes `active`), immediately fetch the meeting link for that circle via `get_circle_meeting_link` and update the `meetingLinks` state, so the button appears without requiring a page refresh.

---

## Technical Summary

| Area | New Files | Modified Files | DB Migration |
|------|-----------|----------------|--------------|
| Reapply | 0 | 1 (BecomeTherapist.tsx) | 1 (DELETE policy) |
| Qualifications / no overlay | 1 (TherapistProfilePage.tsx) | 3 (Marketplace, App.tsx routing, remove modal usage) | 1 (credentials view) |
| Lazy search | 0 | 2 (Marketplace, hook) | None |
| FeatureInfo fix | 0 | 1 (feature-info.tsx) | None |
| Join Meeting refresh | 0 | 1 (Circles.tsx) | None |

