## Plan

1. **Fix the “Therapist not found” page**
   - Update `/therapists/:id` to read from the same discoverability source used by `/therapists` and `/find-support`.
   - Show the therapist’s public display name, photo, bio, focus areas, modality, region, session format, languages, accreditation visibility, and accepting-clients status.
   - Keep the page private behind login as it is now, but stop using the old marketplace-only tables that are causing the not-found state.

2. **Make therapist search easier**
   - Replace the vague “What are you looking for?” placeholder with clearer text like “Search name, issue, therapy type, language…”.
   - Add quick filter chips above the advanced filters so users can immediately tap common needs such as Anxiety, Trauma, Depression, Relationships, Grief, Online, and Accepting clients.
   - Keep “More filters” for deeper choices, but make the main search feel guided rather than empty.

3. **Add therapist discoverability deletion/removal**
   - In the therapist Discoverability settings, add a clear “Remove my public profile” action.
   - This will turn off discoverability and clear public listing fields/photo URL from the therapist’s profile so they disappear from Find a Therapist.
   - Add a confirmation step so therapists don’t remove the profile accidentally.

## Technical notes

- Reuse `get_discoverable_therapists()` and the existing `DiscoverableTherapist` shape instead of the old `therapist_profiles_public` detail lookup.
- No database schema change is needed; this uses the existing `profiles` discoverability fields.
- Keep styling aligned with the existing TheraLink clinical minimal design and mobile layout.