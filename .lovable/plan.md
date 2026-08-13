# Fixes: therapist console link, welcome emails, circles, reviews, tracks and back/saved work

## 1. Therapist console link from the approval email

The approval email points at `/therapist` with tracking parameters. The therapist route gate shows the loading screen and only stops when it has resolved auth, role and application status — if any one of those never resolves (for example the role lookup fails on a cold email open), it stays on the loader forever.

- Add a resolution timeout and error path to the therapist route gate: if status can't be resolved, retry once, then send the user to the pending screen or sign-in with a clear message instead of loading forever.
- Make the gate ignore unknown query parameters and preserve them across the redirect.

## 2. Role-aware welcome email

The welcome function currently accepts a role hint from the caller and defaults to client. It will instead resolve the role server-side from the user's roles/therapist application, so a therapist who signed up as a therapist always gets the therapist welcome (console, profile, clients) and a client gets the client welcome.

## 3. LGBTQ+ affirming visible in Find a Therapist

The affirming badge already renders on therapist cards; it will be raised to the top row of each card so it reads at a glance in the results list, alongside the verified badge.

## 4. Therapist reviews for connected clients

Reviews are read-only today. A "Rate your therapist" card will be added to the My Therapist page for connected clients: star rating plus optional note, available any time once connected, and editable afterwards. It writes to the existing reviews table and feeds the public profile rating.

## 5. Find a Therapist opens at the top

The page will scroll to the top on open (and opt out of scroll restoration), so it never lands on the worldwide directories section.

## 6. Peer Circles list is empty

Confirmed cause: the app reads circles from the `circles_public` view, which currently has no Data-API grants, so it returns nothing even though 23 circles exist. A migration will grant read access on that view to signed-in users, and the page will show a clear message with a retry if the list ever comes back empty rather than rendering only rules.

## 7. Client dashboard button in the therapist header (second image)

The header link's "Client dashboard" label is hidden on small screens, leaving a bare icon. It becomes a visible labelled button on all sizes.

## 8. Guided track wording (third image)

Confirmed cause: every module stores its lessons as structured content, but the renderer only switches to the lesson view when each lesson's exercise has a name, purpose and instructions. Seven Burnout & Mental Fatigue modules are missing those fields, so the raw stored text is printed.

- Make the renderer tolerant: accept lessons with partial or missing exercise data and render prose properly, never printing raw stored content.
- Backfill the seven Burnout modules so each lesson has a complete exercise.

## 9. Saved work: accurate deep links and only real starts

- Deep link each saved item to the exact place and step it was left at (the specific tool entry, the current module of a track, the journal draft), not just the section.
- Only list items the user actually started: tool entries with saved content, tracks with recorded module progress, journal drafts with text. Visiting a screen alone will no longer create an entry.

## 10. Back never loops

Back from a screen opened via saved work (guided tracks especially) will return to where the user came from, or the dashboard when there is no in-app history, using replace navigation so repeatedly pressing back can't cycle the same screens.

## Technical notes

- Files: `src/components/therapist/TherapistRouteGate.tsx`, `TherapistLayout.tsx`, `supabase/functions/send-welcome-email/index.ts`, `supabase/functions/send-credential-notification/index.ts`, `src/components/marketplace/TherapistCard.tsx`, `src/pages/TherapistMarketplace.tsx`, `src/pages/MyTherapist.tsx` (new review card), `src/pages/Circles.tsx`, `src/components/tracks/ModuleContent.tsx`, `src/pages/Tracks.tsx`, `src/hooks/useSavedWork.ts`, `src/hooks/useSmartBack.ts`, `src/hooks/useScrollRestoration.ts`.
- One migration for the circles view grants; one data update for the seven Burnout modules.
- Edge functions redeployed after edits.
