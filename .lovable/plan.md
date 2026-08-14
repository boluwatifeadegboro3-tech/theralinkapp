# Finish the badge work, then make the tour once-only with a replay option

## 1. Finish the LGBTQ+ affirming badge
- Fix the current build error: the badge is used on the Find a Therapist cards but its import is missing.
- Add the same compact badge to therapist results in the Find Support discovery panel (the data field is already available there).

## 2. Tour shows once per person
Today the tour is gated only by browser storage, so it can reappear on a new device or after clearing data, and it can re-show across roles.
- Store completion on the user's profile (server side) as well as locally: clients get a client tour flag, therapists keep using the existing therapist tour flag.
- On load, the tour only auto-opens if the server flag is not set. Finishing, skipping, or closing the tour marks it complete for that user, so it never auto-opens again.

## 3. Replay from settings
- Client settings (Profile page): a "Product tour" row with a short description and a "Take the tour again" button.
- Therapist settings (Therapist console settings view): the same row, launching the therapist version.
- Both use the existing replay event, so the tour opens in place without navigation. Replaying does not reset the completion flag.

## Technical notes
- Migration: add `client_tour_completed boolean not null default false` to `profiles` (therapist flag already exists). Users may only update their own row, as with existing profile columns.
- `AppTour.tsx`: read the relevant flag from the auth profile; write it once when the tour is first shown/dismissed; keep the localStorage check as a fast pre-render guard.
- New small component `src/components/settings/TourReplayCard.tsx` used by both `Profile.tsx` and `TherapistSettingsView.tsx`, calling `startAppTour()`.
