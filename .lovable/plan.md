
Three fixes, tightly scoped.

## 1. Fix the "malformed array literal" crash on Submit for review

Symptom in the screenshot: `Could not save — malformed array literal: "Romanian College of Psychologists (right to independent practice - registration code: 23200)"`. That value is the therapist's **licensing body** string, but somewhere it is being written into a Postgres `text[]` column, so Postgres tries to parse the parentheses as an array literal and rejects the row.

`therapist_applications` has 8 `text[]` columns: `specialties`, `modalities`, `therapy_types`, `languages`, `session_formats`, `insurance_accepted`, `cultural_expertise`, `attachment_urls`. `TherapistSignup.handleSubmit` passes several of these straight from the form (`data.specialties`, `data.modalities`, `data.therapyTypes`, `data.languages`, `data.sessionFormats`) with no runtime coercion. When a legacy row (or a form control that got a string) supplies a bare string into any of these fields, PostgREST forwards it and Postgres blows up with the exact error shown.

Fix, entirely in `src/pages/TherapistSignup.tsx` and `src/pages/TherapistOnboarding.tsx`:

- Add a small `ensureArray(v)` helper (mirrors the existing `toTextArray` in `TherapistOnboarding`): returns `string[]`, splitting on newline/semicolon/comma when a string is passed, dropping empties, returning `[]` for null/undefined/other.
- Wrap **every** value going into a `text[]` column with `ensureArray(...)` before the `therapist_applications.upsert` (`specialties`, `modalities`, `therapy_types`, `languages`, `session_formats`, `insurance_accepted`, `cultural_expertise`, `attachment_urls`).
- Do the same for the mirror `profiles.update` right after (`therapist_specialties`, `therapist_modalities`, `therapy_types`, `therapist_languages`, `session_formats`, etc.).
- In `TherapistOnboarding.autosave`, wrap `public_qualifications: qualifications` in `toTextArray(qualifications) ?? []` (it is currently the only unguarded `text[]` write on that path).
- Improve the failure toast so the therapist sees an actionable message instead of the raw Postgres string: `"We couldn't submit your profile — one of the list fields (specialties, modalities, languages…) contained unexpected text. Please re-open that step and re-select the items."` Log the raw error to the console for us.

Nothing schema-side needs to change.

## 2. Every "contact admin / contact support" mention becomes a direct link

Right now several screens use the words "contact support" / "contact the admin" as plain text with no action. Convert each to the existing `SupportLink` component (which renders a highlighted `mailto:info@theralinkapp.me` link with optional subject), so the path is always one tap.

Files to update (text-only, no logic change):

- `src/pages/TherapistOnboarding.tsx` — the two toast descriptions ("Admins may not see this yet…", "Please try again, or contact support if the problem continues") already can't hold JSX; instead, when either fires, also render an inline note under the Submit button linking to `SupportLink` with subject "Therapist application submit issue".
- `src/pages/RoleSelect.tsx` line 108 — replace "contacting support" with `<SupportLink subject="Change my account role">contacting support</SupportLink>`.
- `src/pages/EnterpriseSetup.tsx` line 174 — description becomes a JSX node containing a `SupportLink` with subject "Enterprise payment verification".
- `src/pages/Onboarding.tsx` line 391 — same treatment for the failure toast, subject "Onboarding error".
- `src/pages/OAuthCallback.tsx` line 44 — same, subject "OAuth connection issue".
- `src/pages/TherapistPending.tsx` lines 139 & 172 — the two `Contact support` buttons already navigate to `/contact`; add a secondary `mailto:` fallback via `SupportLink` next to the button so the therapist can email directly without going through the form.
- `src/components/therapist/onboarding/SubmittedScreen.tsx` line 64 — same treatment as `TherapistPending`.
- `src/i18n/locales/en/therapist.json` key `noAssignmentsDesc` — change "Contact the admin" to "Email the admin", and in the consumer render the phrase via `SupportLink` with subject "Interested in becoming a moderator". Leave the other 14 locale files' text intact; the consumer wraps the whole sentence with the link.

Toasts that can only accept a string will keep the string, but immediately below the toast we render a persistent inline `SupportLink` in the relevant screen — no toast will ever be the only path.

## 3. Admin console: one place to verify therapist profile changes

Today only credential submissions (license number, license state, license type, gov ID, headshot, professional title) land in **Admin → Verification requests** (`VerificationRequestsTab` + `CredentialReviewModal`) via the `therapist_credentials` table. Other profile edits (bio, focus areas, hourly rate, availability, intro video, etc.) autosave straight to `profiles` and go live immediately — which is why the therapist doesn't see a clear "where does this get approved?" answer.

Do two things so the answer is unambiguous:

**a. Make the existing Verification tab discoverable from every therapist submit path.**

- On successful credential submit (`TherapistProfileView.submitVerification`), the toast changes to: `"Sent to admin for review — track it under Admin → Verification requests. Your live profile stays unchanged until it's approved."`
- Under the Verification card in `TherapistProfileView`, replace the current one-liner with: `"Sensitive changes (license, professional title, headshot, government ID) go to Admin → Verification requests. An admin reviews them before they appear on your public profile."` No route link (therapists can't open Admin).
- In `src/pages/Admin.tsx`, promote the Verification tab to be the **first** tab when there is at least one `therapist_credentials` row with `status = 'pending'`, and show a red count badge on the tab trigger.

**b. Add a new "Profile changes" admin sub-tab for non-credential edits.**

Marketing-profile fields (public bio, photo, intro video, banner, focus areas, availability, fee, welcome message, treatment philosophy, cultural expertise) currently go live instantly. Route them through the same pending-mirror pattern the credential fields already use:

- Migration: add `*_pending` mirror columns for the public-marketing fields listed above where they don't already exist (`public_bio_pending`, `public_photo_url_pending`, `public_focus_areas_pending`, `public_fee_amount_pending`, `intro_video_url_pending`, `profile_banner_url_pending`, `welcome_message_pending`, `treatment_philosophy_pending`, `cultural_expertise_pending`, `public_availability_pending`). All nullable. Grants stay the same as `profiles`.
- Autosave in `TherapistProfileView` writes to the `*_pending` column instead of the live column for those fields. Live columns stay untouched.
- A tiny "Changes under review" chip appears in the profile header (already present for credentials) with a bullet list of which fields have pending values.
- New admin RPC `apply_profile_changes(_user_id uuid, _decision text, _rejection_reason text)`, security-definer, gated on `has_role('admin')`. Approve = copy every non-null `*_pending` field into its live counterpart in one statement, then null the pending fields. Reject = null the pending fields and write `discoverable_rejection_reason`. Both actions insert an `audit_logs` row.
- New admin UI: `src/components/admin/ProfileChangesTab.tsx` listing every therapist with at least one non-null `*_pending` marketing field, side-by-side diff (live vs pending) per field, Approve / Reject with reason. Added to `Admin.tsx` next to Verification requests.
- On the therapist side, the toast after autosave changes from `"Saved"` to `"Sent for review — currently visible profile is unchanged until an admin approves."` for the fields that route through pending.

Credential-side approval path (already in `useAdminCredentials.approveCredential`) is unchanged; the two admin tabs are peers.

## 4. Founder view — confirm current recent-signups list still works

No change needed if the prior migration returning `acquisition.recent_signups` is live; if the RPC has drifted (recent hotfixes rewrote `founder_dashboard_data`), re-add the `recent_signups` block. Verify with a `select founder_dashboard_data()` sanity read before shipping.

## Technical notes (developer detail)

- No new packages.
- The pending mirror pattern re-uses the exact approach already present for `license_number_pending` / `therapist_avatar_url_pending`, so RLS on `profiles` needs no change (owner already can write pending columns, admin already can read via `has_role`).
- The new migration must include GRANTs on any new admin RPC (`grant execute on function public.apply_profile_changes to authenticated;`) and re-check `has_role('admin')` inside the function body.
- Failure toast text on the therapist submit is user-facing only; the raw Postgres error still goes to the console for debugging.

## Out of scope

- Redesigning the therapist profile settings UI beyond adding the "Changes under review" chip.
- Real-time collaboration or notifications when an admin approves (email already goes out via existing pipeline).
- Reworking the credential-review modal.
