## What's wrong

1. The screenshot is the **old** `/therapists` page (`TherapistMarketplace.tsx`). It reads from `therapist_profiles_public` (old marketplace fields: bio, hourly rate, specialties). The new flow you approved writes to the **discoverability** fields (`public_bio`, `public_focus_areas`, `discoverable=true`, `discoverable_status=approved`) and is read via `get_discoverable_therapists()` on `/find-support`. So therapists who set themselves up via Discoverability never appear on `/therapists` — two parallel systems.

2. The chips in "What I help with" (Discoverability settings + Find Support filters) currently only cover 12 areas. You want more.

## Plan

### 1. Make "Find a Therapist" use the discoverability listing everywhere

Replace the old marketplace at `/therapists` with the new discovery experience so there is one source of truth.

- Convert `src/pages/TherapistMarketplace.tsx` into a thin wrapper that renders the same `TherapistDiscoveryPanel` + data-fetch used by `FindSupport.tsx` (calls `get_discoverable_therapists()` RPC), under the existing "Find a Therapist" header/back button.
- Keep the route `/therapists` working (dashboard tile, AppGuide, Profile, Week4ReflectionModal, ConversationInsightCard all link to it — no need to touch those).
- Card click still navigates to `/therapists/:id` (TherapistProfilePage already exists).
- Remove the unused `useTherapistMarketplace` price/specialty filters from this page — the discovery panel handles search, region, focus areas, modality, languages, session format, accepting-clients.
- Empty state copy matches `/find-support`: soft "our network is growing" message, not "No Therapists Found / Clear Filters".

Net effect: anyone a therapist makes themselves discoverable for shows up immediately on `/therapists` and `/find-support` alike. Searching "Boluwatife" will match against `public_display_name` / `nickname` / `public_bio`.

### 2. Expand "What I help with" chips

Grow the canonical list from 12 → ~32, grouped by theme but rendered as a flat chip wrap (same UI).

New combined list, used in **both** `DiscoverabilitySection.FOCUS_AREA_OPTIONS` and `TherapistDiscoveryPanel.FOCUS_AREAS`:

Mood & mind: Anxiety, Depression, Stress, Burnout, Sleep, Low self-esteem, Anger
Trauma & safety: Trauma, PTSD, Childhood trauma, Abuse & domestic violence
Relationships & family: Relationships, Family conflict, Parenthood, Divorce & separation, Loneliness
Identity & life stage: Identity, LGBTQ+, Gender, Race & culture, Faith & spirituality, Life transitions
Body & health: Chronic illness, Chronic pain, Eating & body image, Addiction & recovery, Neurodivergence (ADHD/autism)
Work & money: Work & career, Money & finances, Academic stress
Loss & change: Grief & loss, Perinatal & fertility, Menopause

Extract to a single shared module `src/lib/therapistFocusAreas.ts` exporting `FOCUS_AREAS: string[]` so the discoverability form and the search filter can never drift again.

### 3. No DB changes

The `public_focus_areas` column is already `text[]`, so the expanded labels just get stored as new strings. Existing therapist selections remain valid.

## Files touched

- `src/pages/TherapistMarketplace.tsx` — replace marketplace UI with discovery panel + RPC fetch (mirror of `FindSupport.tsx` therapist section)
- `src/lib/therapistFocusAreas.ts` — **new**, shared list
- `src/components/settings/DiscoverabilitySection.tsx` — import shared list
- `src/components/findSupport/TherapistDiscoveryPanel.tsx` — import shared list

## Out of scope

- Old `useTherapistMarketplace` hook, `TherapistFilters` and `TherapistCard` components stay in the repo unused (can be cleaned up later); no behavioral risk to remove now if you'd like — say the word.
- No changes to nav fade, FAB, or PWA behavior.