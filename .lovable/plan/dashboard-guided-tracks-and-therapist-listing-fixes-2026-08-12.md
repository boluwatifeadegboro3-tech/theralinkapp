# Dashboard, Guided Tracks, and Therapist Listing Fixes

## Goal
Remove the “Thera wants to ask you something” feature, return clients to their exact previous dashboard position, deepen every guided-track module, and make the therapist discoverability switch save reliably.

## Implementation

### 1. Remove “Thera wants to ask you something”
- Remove the opener card from the client dashboard and delete its unused component/import.
- Leave historical dismissal rows harmlessly archived; no user data needs to be deleted.
- Confirm no opener card or opener-specific chat launch remains anywhere in the dashboard flow.

### 2. Make dashboard position restoration reliable
- Consolidate the two competing scroll-restoration implementations into one source of truth so they cannot overwrite each other.
- Save the dashboard offset before every route departure, including cards, Moments, Thera, check-ins, journal, tracks, notifications, side navigation, and bottom navigation.
- Restore by dashboard route/session after its asynchronous content has reached sufficient height, without briefly saving `0` over the intended position.
- Treat explicit fresh dashboard entries separately from returns: returning restores the exact offset; a genuinely new dashboard visit may start at the top.
- Add focused tests for browser Back, in-app Back, dashboard navigation, and delayed card rendering.

### 3. Expand every guided-track module
- Update all 185 published modules across all 34 tracks, not only the shortest tracks.
- Standardize each module on the rich lesson format the current UI already supports:
  - clear explanation of what is happening and why;
  - 3–5 short, progressive lessons;
  - a named practical exercise with purpose and step-by-step instructions;
  - a concrete minimum action;
  - a low-energy alternative;
  - an appropriate time anchor and guided-practice setting;
  - a brief integration/reflection prompt.
- Preserve each track’s existing order, progress, completion, bookmarks, adaptive pacing, risk safeguards, and feedback flow.
- Expand the 95 thin modules and review/enrich the 90 already structured modules for consistent depth, plain English, physiological framing, and clinically responsible boundaries.
- Apply the content through a repeatable database migration so the update is reviewable and consistent across environments.
- Validate that every published module parses correctly and renders without falling back to malformed or empty content.

### 4. Fix “List me on Theralink’s Find a Therapist page”
- Harmonize the two profile-protection triggers with the controlled discoverability update. They currently revert `discoverable` and `discoverable_status` for non-admin therapists, causing the exact “Your listing didn’t change” message shown in the screenshot.
- Continue protecting verification, moderation, suspension, and admin-only fields while allowing an authenticated therapist to control only their own listing state.
- Keep the listing state internally consistent: on means `discoverable=true` with approved/live status; off means hidden with no stale rejection state.
- Make the switch wait for the saved response, prevent duplicate taps, read back the stored state, and provide a direct contact link only if a real failure remains.
- Verify switch on, switch off, close/reopen settings, refresh, and public Find a Therapist visibility.

## Technical validation
- Run targeted component tests for dashboard scrolling, module parsing/rendering, and discoverability UI states.
- Verify the database migration, trigger behavior, permissions, and listing RPC using therapist and non-therapist roles.
- Exercise the affected flows in mobile and desktop previews, checking console and network results for errors.
