# Demographics — warmer icon, add Region, show once during onboarding

The Demographics block currently lives in `src/pages/Profile.tsx` (collapsed section). It uses a 📊 emoji and has two fields (Age range, Therapy type). Region currently piggybacks on the Location section's `country` field. We'll align the UI to the user's spec and also surface it once at onboarding so clients see it during setup and never again.

## Changes

### 1. `src/pages/Profile.tsx` — Demographics section
- Replace the `📊` emoji with a **`Shield`** icon from `lucide-react` (warmer, signals safety not data collection), styled `h-5 w-5 text-primary`.
- Keep the privacy copy exactly as-is: *"Used only for anonymized insights. Never shown with your name or linked to your identity outside your account."*
- Add a third optional field **"Region"** below Therapy type, same dropdown styling. Options grouped by major region (writes to `profiles.country` so the existing `check_in_metadata` trigger keeps working — no migration needed):
  - Prefer not to say (default)
  - United Kingdom, Ireland
  - United States, Canada
  - Europe (other)
  - Africa
  - Middle East
  - Asia
  - Oceania
  - Latin America
- Wire the dropdown to the existing `country` state (already saved on submit). This keeps a single source of truth and avoids duplicate columns.

### 2. `src/pages/Onboarding.tsx` — show demographics once during setup
- Insert a new **optional** step between current Step 4 (goals) and Step 5 (privacy/eligibility), bumping `TOTAL` from 5 to 6.
- Step content: Shield icon header, the same privacy copy, and the three dropdowns (Age range, Therapy type, Region) — all optional, all default to "Prefer not to say".
- `canNext` for this step is always `true` (fully optional, per spec).
- On `handleComplete`, include `age_range`, `therapy_type`, and `country` (only when non-empty) in the `profiles` update alongside existing fields.
- Clients never see this screen again after onboarding completes — the Profile section remains available for those who want to update later, but it stays collapsed and out of the way.

### 3. Therapist visibility — confirm none
- No change needed. Demographics are not surfaced in any therapist view today, and `check_in_metadata` RLS only allows the owning client to read their own rows. Therapists do not see individual demographics. Aggregated admin analytics can be built later from `check_in_metadata` without exposing identities.

## Out of scope (per your message)
- No changes to the privacy copy.
- No new database columns or migrations — we reuse `profiles.age_range`, `profiles.therapy_type`, and `profiles.country`.
- No therapist-facing UI changes.
- No admin aggregate dashboard in this pass (foundation already exists via `check_in_metadata`).
