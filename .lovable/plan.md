## Goals

Make the therapist profile fully self-serve and make session requests actionable from notifications on both sides.

## 1. Therapist profile page (`TherapistProfileView.tsx`)

Rework into an **edit-and-save** page (no re-verification prompts for marketing fields — verification stays admin-side for credentials only):

- **Delete profile** section (danger zone) at the bottom — reuse `TherapistDeleteAccountCard` (already exists in `settings/`) so therapists can delete without going through Settings > Danger zone.
- **Accepting new clients** toggle (`therapist_available`)
  - Default = ON for new therapists (migration: set default true + backfill nulls to true).
  - When OFF: therapist is hidden from `therapist_profiles_public` / Find a Therapist directory. Enforce in the SQL view/hook filter (`useTherapistMarketplace` already reads `therapist_available` — add `.eq('therapist_available', true)` server-side).
- **Editable fields** grouped as simple sections, each with an inline Save button (autosave stays for low-risk fields):
  - Basics: display name, title, pronouns, location, languages, avatar, banner
  - About: bio, welcome message
  - How I work: new free-text field `therapist_how_i_work`
  - Modalities: multi-tag input `therapist_modalities text[]`
  - Areas of expertise (existing `therapist_specialties`)
  - Who I work with (existing)
  - Fees: hourly rate, currency, sliding-scale note (`therapist_fees_note`)
  - **Weekly availability** grid (reuse `TherapistAvailabilityManager` — currently only in Settings; embed here too)
- Remove the "under review" / "submit for verification" affordances from this page for anything that isn't a credential. Marketing-field `_pending` mirror still writes silently for admin review, but the UI just shows "Save" and a "Saved" chip.

## 2. Public therapist profile (`src/pages/TherapistProfilePage.tsx` + `components/marketplace/TherapistProfile.tsx`)

Add these sections for clients viewing a therapist from Find a Therapist:

- **How I work** (new)
- **Modalities** (chip list)
- **Fees** (rate + sliding-scale note)
- **Reviews** — surface existing `TherapistReviews` component prominently with average rating summary card at top
- Keep existing About / Areas / Who I work with / Weekly availability / Languages / Trust & credentials
- Existing "Connection request pending" banner: add a **Cancel request** button that calls a new edge function `cancel-session-request` (or updates `public_session_requests` / `session_requests` row status to `cancelled` when `requester_user_id = auth.uid()` and status = `new`). RLS policy update to allow requester to cancel own pending request.

## 3. Notifications become actionable

Both sides currently just deep-link to the console. Change to inline view + actions:

- **Therapist** notification for new session request:
  - Notification row already exists. Add `SessionRequestSheet` opened by clicking the bell item — shows requester name, message, proposed slots, Accept / Decline buttons (uses existing `respond-session-request`).
  - Route change in `useMessageNotifications` / `NotificationsView`: instead of `navigate('/therapist?tab=requests')`, open the sheet with the request preloaded.
- **Client** notification for accepted/declined/cancelled: opens a small sheet with next-step CTA (connect link on accept, message on decline). No console redirect needed.

## 4. Database migration

```text
- profiles.therapist_available default true; backfill null/false-for-new set to true
- profiles: add therapist_how_i_work text, therapist_modalities text[] default '{}', therapist_fees_note text
- mirror _pending columns for the 3 new fields (extends existing verification system)
- public_session_requests: allow requester to UPDATE status -> 'cancelled' via RLS (self only, status='new')
- therapist_profiles_public view/policy: filter therapist_available = true
```

## 5. Files touched

- `src/components/therapist/TherapistProfileView.tsx` — restructure to edit/save + delete section + availability grid
- `src/components/therapist/SessionRequestSheet.tsx` — new
- `src/components/therapist/TherapistNotificationsView.tsx` — open sheet on click
- `src/pages/TherapistProfilePage.tsx` + `components/marketplace/TherapistProfile.tsx` — new sections + cancel-request button
- `src/hooks/useTherapistMarketplace.ts` — filter `therapist_available = true`
- `src/hooks/useMessageNotifications.ts` — inline handler for request notifications
- New edge function `cancel-session-request`
- New migration for schema + defaults + RLS

## Out of scope

- Redesigning the notifications bell UI itself
- Changing credential verification flow (stays admin-approved)
- Reviews write flow (already exists via `therapist_reviews`)

Confirm and I'll build it.