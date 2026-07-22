Three tightly-related fixes plus one Founder addition.

## 1. Fix the "license_state NOT NULL" crash on verification submit

The Professional Profile "submit for review" panel currently collects only `license_number`, `licensing_body`, `professional_title`, headshot, and gov-ID, then inserts a bare row into `therapist_credentials`. That table requires `license_type`, `license_number`, AND `license_state` NOT NULL — hence the toast in the screenshot.

Fixes in `TherapistProfileView.tsx` (verification section only):

- Add a required **Licensing region / state** input (`license_state`) to the "Verification" fields, alongside the existing license number, licensing body, and professional title.
- Client-side guard: the "Submit for review" button stays disabled until `license_type` (professional title), `license_number`, and `license_state` are all present. Show a small inline hint listing which fields are still missing.
- Insert the full credential row: `{ therapist_user_id, license_type, license_number, license_state, document_urls, status: 'pending', submitted_at: now() }`.
- Keep the existing `profiles.*_pending` writes for the headshot / gov-ID so the admin can see them attached to the same review.

## 2. Route review + approval through the existing Admin console

Approvals already live at **Admin → Verification requests** (`VerificationRequestsTab` + `CredentialReviewModal`), which reads `therapist_credentials` and calls `approveCredential` / `rejectCredential`. There is no second review destination — the fix above simply makes new submissions land there correctly.

Small clarity fixes so this is obvious to the therapist:

- Under the profile status badges, replace the current one-line description with: "Sensitive changes are reviewed by an admin before going live. You can track the request under **Admin → Verification requests**." (Wording only — no route link, since therapists can't open Admin.)
- On successful submit, update the toast to: "Sent to admin for review — your live profile stays unchanged until it's approved."
- `CredentialReviewModal` already displays license_state; no change needed there.

Extend `approveCredential` (in `useAdminCredentials`) so that when an admin approves a credential, the pending profile mirrors also promote: copy `*_pending` columns into their live counterparts and clear the pending fields. This closes the loop so headshot + gov ID + professional title actually update once approved. Rejection clears the pending values too.

## 3. Polish the Therapist Profile settings surface

The current page is a stack of accordion sections with dense form fields and a very tall single column on mobile — the screenshot shows why it feels "rough". Same information, cleaner presentation:

- **Sticky header** with the profile status chips (Verified / Verification pending / Changes under review) plus a "Preview public profile" button that opens `/therapist/:id`.
- **Two-column layout on `md+`**: left column = editable sections, right column = a small "How your profile is used" helper card + verification checklist (which fields are approved, which are pending).
- **Section restyle**: each accordion trigger becomes a card row with icon + title + one-line subtitle + a status hint on the right ("Auto-saves" / "Reviewed by admin"). Only one section open at a time on mobile so it stops feeling like an infinite form.
- **Verification section**: promote it to its own card at the top so the required fields (title, license number, license state, documents) are the first thing a pending therapist sees. Show the current approved values in muted text beside each editable "pending" field.
- **Consistent typography and spacing** using existing tokens — no new colors, no gradients.

No behavioural changes beyond what section 1 requires; this is a visual/structural pass.

## 4. Founder view: name the people behind each signup

Today the Acquisition card shows aggregate counts per source but no names. Extend it to answer "who signed up from where?".

- Extend `founder_dashboard_data()` to return a new field:
  ```
  acquisition.recent_signups: [{
    user_id, name, email, role, source_label,
    utm_source, utm_campaign, referrer, signed_up_at
  }]
  ```
  Pulled from `signup_attributions` LEFT JOIN `profiles` LEFT JOIN `auth.users`, last 30 days, ordered newest first, cap 100.
- In `Founder.tsx`, add a new sub-card under "Acquisition" titled **"Recent signups"** with a compact table: Name · Email · Role · Source · When. Group visually by `source_label` (Direct / LinkedIn / Google / Other) so the counts already shown line up with the actual names underneath.
- Small "Copy emails" button per source for outreach.

## Technical notes (developer detail)

- Migration: extend `founder_dashboard_data` RPC to add `acquisition.recent_signups` while preserving every existing field the frontend reads.
- `therapist_credentials` INSERT already permitted by RLS for the row owner; no policy change.
- The admin approval extension will be a new security-definer RPC `apply_approved_credential(_credential_id uuid)` called from `useAdminCredentials.approveCredential`, so the pending → live column promotion happens atomically and respects `has_role('admin')`.
- No new tables. No design tokens added.

## Out of scope

- Redesigning the public `/therapist/:id` client-facing profile (that was done in a prior turn).
- Adding reviews / ratings / booking calendar (already reserved slots exist).
- Notification email template changes.
