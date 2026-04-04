

## Fix: Therapist Marketplace Not Showing Registered Therapists

### Root Cause

The database view `therapist_profiles_public` filters with `WHERE therapist_available = true`. The only registered therapist in the database has `therapist_available = false`, so the marketplace always returns zero results.

Beyond that, even when therapists exist, the marketplace requires clicking "Search" before showing anything -- a real marketplace should show all available therapists by default and let search narrow results.

### Changes

#### 1. Database Migration: Update the view to show all therapists with a bio

Remove the `therapist_available = true` filter. Instead, show any therapist who has set up a bio (indicating they've completed their profile). Availability will still be displayed as a badge on each card so clients know who's accepting new clients.

```sql
CREATE OR REPLACE VIEW public.therapist_profiles_public AS
SELECT id, nickname, therapist_bio, therapist_specialties,
       therapist_available, therapist_verified, therapist_hourly_rate,
       therapist_avatar_url, therapist_currency
FROM profiles
WHERE therapist_bio IS NOT NULL;
```

#### 2. Show therapists by default (no "Search" gate)

| File | Change |
|---|---|
| `src/pages/TherapistMarketplace.tsx` | Remove the `hasSearched` gate. Load and display all therapists on page load. The search/filter controls narrow results in real-time. Remove the "Search for a Therapist" empty state card. |
| `src/hooks/useTherapistMarketplace.ts` | Remove the `enabled` option check -- always fetch. Make search filtering happen live as the user types (already debounced). |

#### 3. Improve the N+1 reviews query

Currently the hook fetches reviews one-by-one per therapist in a loop. This will be changed to a single batch query for all therapist IDs to improve performance.

| File | Change |
|---|---|
| `src/hooks/useTherapistMarketplace.ts` | Replace the per-therapist review loop with a single query using `.in('therapist_user_id', ids)`, then group results client-side. |

### Summary
- View shows all therapists with a profile (not just "available")
- Marketplace loads results immediately on page visit
- Search and filters narrow results in real-time
- Reviews fetched in one query instead of N

