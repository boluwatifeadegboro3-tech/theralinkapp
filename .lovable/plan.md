# Founder clean-up, therapist application fixes, and connection-request repairs

## 1. "AF" and signup origin in the Founder view

"AF" is not a bug in the data: during onboarding people pick a **Region** from a dropdown whose values are stored as codes (`UK_IE`, `US_CA`, `EU`, `AF` = Africa, `ME`, `AS`, `OC`, `LATAM`). The Founder table prints the raw code. Current values in the database: Nigeria (14), United Kingdom (7), AF (6), plus Pakistan, India, South Africa, Bangladesh, EU.

- Map every stored code to a readable label ("Africa", "Europe", "United Kingdom & Ireland", …) so no codes are ever displayed.
- Show where each user signed up from directly under/beside their name in the live users table (the same attribution source already used elsewhere in the Founder view: referral source / UTM campaign, with a clean "Direct" fallback instead of Unknown).

## 2. Trim the Founder view

- Remove the **Activation funnels** section entirely (therapist + client funnels).
- Remove repetition: signup-source data appears both in Acquisition and in the per-user tables, and several counters duplicate the Live presence cards. Keep one canonical place for each number: Live presence for counts, Acquisition for the weekly trend, the tables for per-user detail. Everything removed is display-only, no data is deleted.

## 3. Sign-in error for people who have no account

Today any failed sign-in shows "Invalid email or password". Instead, check whether an account exists for that email (via a safe server-side check that only returns exists/does not exist, no other data) and show "We couldn't find an account with that email. Create one to get started." with a link straight to sign-up. Genuine wrong-password attempts keep the existing message.

## 4. Therapist welcome email

Therapist sign-up currently triggers the generic account-creation welcome first (the shared sign-up path sends the client version before the therapist role exists), so therapists receive the client email. Fix: the sign-up path will not send anything when the person is registering as a therapist, and the therapist flow sends the therapist version once. If a role can't be resolved yet, the email is held until it can.

## 5. Therapist application changes

- "Biggest challenge between sessions" becomes optional.
- **Qualifications** become compulsory, and every education/training field (degree, institution, graduation year, and the training/qualification entries) becomes compulsory.
- Accreditation/licensing body is no longer UK-centred: an international list grouped by region (UK, Ireland, US, Canada, Australia/NZ, South Africa, Nigeria, India, EU and others) plus a free-text "Other — type your regulator" option. Existing entries are untouched.
- Profile photo section gains the explicit instruction that the photo must be a clear photo of yourself (face visible, no logos or group photos).

## 6. Admins see the full application

The admin review screen will show every field submitted in the application, grouped into sections (identity and contact, licensing and accreditation, education and training, practice details, specialties and modalities, fees and availability, inclusion details, declarations and uploads), with empty fields shown as "Not provided" so nothing is hidden.

## 7. Connection requests always show the client's name

Where a request currently renders "Client", it will resolve the real name (display name, then nickname) for both the in-app request cards and the notification text, with a single consistent fallback that is never the word "Client".

## 8. Session Prep fixes (screenshots)

- **Top feelings** show raw tag ids (`be_heard`, `make_sense`, `calm_body`). They will be rendered through the existing human-label mapping ("Wanting to be heard", "Wanting things to make sense", "Wanting a calmer body"), with any unmapped tag falling back to sentence case.
- **"Unable to generate clinical briefing"**: I will run the session-prep function against this therapist/client pair, read its logs to find the actual failure, fix the cause, and make the card show a specific, useful message (and a retry) instead of a dead end when generation genuinely fails.

## 9. Notifications stop once a request is handled

When a connection or session request is accepted, declined or cancelled, the related notification is marked read/resolved so the bell and badge counts clear automatically.

## 10. "Review request" email button

The email points at the therapist console requests tab. I will reproduce the link end-to-end in a browser (signed out and signed in) to find why it hangs on load, then fix the gate that blocks it, so the link either lands on the request or, when signed out, shows sign-in and continues to that exact request afterwards.

## Technical notes

- Region labels: shared map used by the Founder table and any other display of `profiles.country`.
- Account-existence check: a `SECURITY DEFINER` RPC returning only a boolean, rate limited, so no email enumeration surface beyond what sign-up already reveals.
- Notification resolution: extend the existing request status triggers (`on_client_request_response`, `notify_session_request_status`) to mark the originating notification read.
- Session prep: `generate-session-prep` edge function plus `SessionSnapshotStrip`; tag labels come from `src/lib/checkin/tagLabels.ts`.
- Application field requirements live in the zod schema in `TherapistSignup.tsx` and the matching therapist onboarding step.
