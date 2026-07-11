## Fixes

**1. Therapist agreement 404**
In `TherapistHelpSupportCard.tsx` the link points to `/legal/therapist-agreement`, but the registered route is `/therapist-agreement`. Change the `href` to `/therapist-agreement`.

**2. "Accepting new clients" default ON**
In `TherapistSettingsView.tsx`, initial state is `useState(true)` but if the profile row has `null`, the toggle appears off. Ensure new therapist profiles have `therapist_available = true` by default (safe UI default + DB default). Update the loader to fall back to `true` when null, and set `therapist_available` to `true` on first save if missing. (Existing accounts stay unchanged unless null.)

**3. Availability vs Discoverability duplication**
Both control whether a therapist appears in the directory. Remove the "Availability — Accepting new clients" card from `TherapistSettingsView.tsx` and keep only the richer **Discoverability** section (which already handles listing).

**4. Security Health vs Two-Step Verification duplication**
`SecurityHealthCard` already surfaces 2FA status and a prompt. Remove the standalone `TwoStepVerificationCard` from `SecuritySettings.tsx` so only `SecurityHealthCard` (which links into 2FA setup) is shown. Keep the password card.

**5. Admin "Verification Requests" tab**
Therapists already submit credentials during signup (handled by the Applications tab / credential review flow). Remove the redundant `verification` tab from `src/pages/Admin.tsx` (both the `TabsTrigger` and `TabsContent`). Keep `VerificationRequestsTab.tsx` file untouched in case it's needed later, just unmounted.

## Files touched
- `src/components/therapist/settings/TherapistHelpSupportCard.tsx` — fix href
- `src/components/therapist/TherapistSettingsView.tsx` — remove Availability card, default true
- `src/components/settings/SecuritySettings.tsx` — remove TwoStepVerificationCard render
- `src/pages/Admin.tsx` — remove verification tab trigger + content
