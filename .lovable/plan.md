## Goal

Make the "List me on Find a Therapist" setup a built-in step of the therapist onboarding flow instead of a banner that appears later on the dashboard.

## Where it lives today

- **Onboarding (`src/pages/TherapistIntake.tsx`)** — 6 steps: name/title → modality → client count → challenges → referral → invite first client. No mention of public discoverability.
- **Dashboard (`src/pages/Therapist.tsx`)** — shows `<DiscoverabilityIntroCard />` nudge banner after onboarding, prompting them to turn it on and routing them to Settings.
- **Settings (`src/components/settings/DiscoverabilitySection.tsx`)** — full form (display name, photo, modality, region, bio, languages, accreditation, focus areas, session format, accepting-clients toggle) that flips `profiles.discoverable = true` and `discoverable_status = 'approved'`.

## Change

### 1. Add a new step to `TherapistIntake.tsx`

Insert a **Step 6: "Be findable by new clients"** before the existing invite step (which becomes Step 7). `TOTAL` goes from 6 → 7.

The step has two paths:

- **"Set up my public listing"** — expands an inline mini-form with the required fields to go live:
  - Public display name (prefilled from intake name)
  - Public photo (upload to `therapist-public-photos` bucket, same as Settings)
  - Modality (prefilled from Step 2)
  - Region/city
  - Public bio (280 char max)
  - Accreditation body + registration number
  - Toggle: show accreditation publicly
  - Focus areas (chips, from `FOCUS_AREAS`)
  - Session format (In person / Online / Both)
  - Languages (chips, default English)
  - Toggle: accepting new clients (default on)
- **"Skip for now"** — proceeds without setting `discoverable`. They can still enable it later in Settings.

Validation matches `saveAndGoLive` in `DiscoverabilitySection`: every field required, bio ≤ 280 chars. Skip is always allowed.

On submit, the existing `handleSubmit` writes the standard intake fields, and if the user chose to go live, the same update also sets:
```
discoverable: true,
discoverable_status: 'approved',
discoverable_submitted_at: now(),
public_display_name, public_photo_url, public_modality, public_region,
public_bio, public_languages, accreditation_body, accreditation_number,
discoverable_show_accreditation, public_focus_areas,
public_session_format, public_accepting_clients
```

No schema changes — every column already exists and is already written by the Settings flow.

### 2. Remove the dashboard banner

Delete the `<DiscoverabilityIntroCard />` render in `src/pages/Therapist.tsx` (and its import). The banner is no longer needed since discoverability is handled at onboarding; therapists who skipped can still toggle it on from Settings. The component file is left in place in case we want to reuse it.

### 3. Settings page stays exactly as it is

`DiscoverabilitySection` is the long-term home for editing the listing, deleting it, or toggling off. No changes there.

## Files touched

- `src/pages/TherapistIntake.tsx` — add Step 6 UI + state + persistence; bump `TOTAL` to 7; shift invite to Step 7.
- `src/pages/Therapist.tsx` — remove `DiscoverabilityIntroCard` import and render.

## Out of scope

- No DB migration.
- No copy changes to Settings.
- No changes to the public Find-a-Therapist page or moderation flow.
