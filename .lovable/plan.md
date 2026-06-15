# Plan

## Part A — Hide the circled Google sitelinks

The two links Google is surfacing as sitelinks (`What best describes you?` → `/questionnaire`, and `Incident Response Policy` → `/incident-response` / `/security/incident-response`) are public pages we don't want featured. We'll signal Google to drop them.

1. **`public/robots.txt`** — add explicit Disallow rules:
   ```
   User-agent: *
   Disallow: /questionnaire
   Disallow: /incident-response
   Disallow: /security/incident-response
   ```
   Keep the `Allow: /` defaults and sitemap line; add the disallow block under every user-agent group.

2. **`public/sitemap.xml`** — remove any `<url>` entries for those paths if present so they're not advertised for indexing.

3. **`src/pages/PreAuthQuestionnaire.tsx` and `src/pages/IncidentResponse.tsx`** — add a `noindex, nofollow` meta tag (via the existing `usePageMeta` hook, extended with a `robots` option, or a direct `<meta name="robots">` injection in the page) so Google removes them from search results over the next crawl.

No footer/route removal — the pages stay reachable for users who navigate to them directly.

## Part B — Move Therapist Discovery into therapist onboarding

Therapist onboarding lives in `src/pages/TherapistIntake.tsx` (the 6-step pre-dashboard wizard) — the existing step 6 already contains a Discoverability form, but it is **optional** (`setupListing` defaults to `null`, "Skip for now" is allowed) and requires extra fields (accreditation) that block quick activation. We'll make it required, slim it to the minimum profile, and add a Review step.

### New step order in `TherapistIntake.tsx`

1. **Welcome** — keep existing intro/title+name step (step 1).
2. **Professional details** — keep modality step (step 2) and the existing practice context (current client count, between-session challenges, referral source) folded together. Nothing removed.
3. **Specialties & areas of expertise** — NEW dedicated step using the existing `FOCUS_AREAS` list from `src/lib/therapistFocusAreas.ts` as a multi-select grid; saves to `public_focus_areas` (and mirrors selection into `specialties` on the profile so Discovery search matches).
4. **Therapist Discovery profile setup** — REQUIRED. Collects only the minimum needed for a discoverable listing:
   - Profile photo (`public_photo_url`, uploaded to `therapist-public-photos` bucket — reuse existing `handleListingPhoto`)
   - Professional title (already collected — prefilled into `public_display_name` / `public_modality` display)
   - Short bio (`public_bio`, 280 char cap)
   - Location (`public_region`)
   - Online / in-person / both (`public_session_format`)
   - Accepting clients toggle (`public_accepting_clients`, default true)
   
   Remove the `setupListing` skip path. Drop accreditation and language requirements from `listingValid` — those move to Profile Settings for later completion.
5. **Review profile** — NEW read-only summary card showing photo, name, title, bio, location, focus areas, session format. Buttons: "Edit" (jumps back to the relevant step) and "Looks good — go to dashboard".
6. **Invite first client (optional)** — keep existing invite step as a final optional step after review.
7. **Dashboard** — on submit, write all fields plus:
   ```
   discoverable: true,
   discoverable_status: 'approved',
   discoverable_submitted_at: now(),
   ```
   so the therapist is **immediately searchable** in `get_discoverable_therapists` and disappears from any "complete your profile" nudge.

### Supporting cleanup
- **`src/components/therapist/DiscoverabilityIntroCard.tsx`** — keep the file but only render when `discoverable=false` (legacy users); newly-onboarded therapists will not see it because onboarding now flips them on.
- **`src/pages/Therapist.tsx` (TherapistOnboardingTour)** — no functional change; existing dashboard tour still runs.
- **`useTherapistApplicationStatus`** / `resolvePostAuthRoute` — no change; the gate that routes therapists to `/therapist-intake` before `/therapist` already enforces "must finish onboarding before dashboard".

### Data model
No migrations required — all destination columns (`public_photo_url`, `public_bio`, `public_region`, `public_session_format`, `public_accepting_clients`, `public_focus_areas`, `discoverable`, `discoverable_status`) already exist on `profiles`.

### Validation
- `canNext` for the new Specialties step: at least 1 focus area selected.
- `canNext` for the Discovery step: photo + bio (10–280 chars) + region + session format.
- `canNext` for Review: always true.

### Files touched
- `public/robots.txt`
- `public/sitemap.xml`
- `src/pages/PreAuthQuestionnaire.tsx`
- `src/pages/IncidentResponse.tsx`
- `src/hooks/usePageMeta.ts` (add optional `robots` field if not already supported)
- `src/pages/TherapistIntake.tsx` (restructure to 7 steps, make Discovery required, add Specialties + Review steps, relax `listingValid`)

### Out of scope (deferred to Profile Settings, per the spec)
Qualifications, session fees, languages, weekly availability schedules, website links, detailed experience — these remain editable in `DiscoverabilitySection` / `TherapistSettingsView` after onboarding.
