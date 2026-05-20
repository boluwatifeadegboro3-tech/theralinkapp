## Fix "Delete my public profile" error

**Issue:** Delete sets `public_languages` to `null`, but the column has a NOT NULL constraint, so the update fails.

**Fix:** In `src/components/settings/DiscoverabilitySection.tsx` `deletePublicProfile()`, replace nulls on array columns with empty arrays (or safe defaults), matching the table's constraints:
- `public_languages: []`
- `public_focus_areas: []` (also array, keep consistent)
- Keep nullable text/photo fields as `null`
- Keep `discoverable: false`, `discoverable_status: 'none'`

Also reset local form state so the UI reflects the cleared profile without a reload.

No DB migration needed.