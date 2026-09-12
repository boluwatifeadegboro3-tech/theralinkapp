# Fixes across profiles, policy pages, check-ins and first-run

## 1. Therapist profile in Find a Therapist
- Remove "verification in progress" and all licence/credential detail from the public profile.
- Show years of practice, plus a simple verified tick only when verification is approved.

## 2. Landing page
- Make the "Features" and "FAQ" links in the top bar actually jump to their sections (the anchors they point at don't match the sections on the page).
- Remove "Early access" from the landing page and footer links.

## 3. Broken links (404s)
- "Responsible disclosure details" and "report a vulnerability" currently point at a raw file path that isn't served. Point both at the existing in-app Responsible Disclosure page.
- Sweep the Trust, Security and Incident Response pages for any other link to that file path.

## 4. Safeguarding and AI Transparency (alerting stays ON)
- Rewrite both pages so they agree: a risk flag notifies the connected therapist, state exactly what triggers it, that therapists are notified when they next open Theralink or by email, that this is not real-time monitoring, and that Theralink is not an emergency service.
- Make crisis resources on policy pages global: a manual country selector (no location collected), UK numbers only when the UK is chosen, and UK professional bodies and legislation moved into a clearly labelled UK section.

## 5. When a client invites a therapist later
- On connection, the therapist immediately sees the client's existing picture: focus areas, recent check-in trend, patterns and anything the client chose to share, rather than an empty client page.

## 6. Check-in experience
- "What we heard" becomes adaptive: it reflects what the person actually recorded, so an okay day with "work went well" never gets read back as something weighing on them.
- Remove the "How do you feel now?" step after a check-in.
- Fix the crash when opening what's under "Remember what helps".
- Opening a past check-in should show it as a check-in, not as a journal entry.
- Quick check-in should stay on screen when you open "more details" and come back without saving.
- Fix the stuck screen where nothing can be clicked.
- "Save as a reflection" must actually save and confirm.

## 7. Adaptive, AI-led check-in questions
- Questions are generated from the person's focus areas and their recent progress, so they change day to day as things improve or change.
- Every answer is saved and feeds Progress.

## 8. Progress tracking everything
- Any activity in Theralink (tools, moments, reflections, focus actions) is logged against the relevant theme, so something anger-related shows up in Progress under that theme.

## 9. First-run experience
- The welcome tour shows once for a new account, then never again.
- "Your first journey" becomes: set Today's Focus, set how Thera speaks to you, do your first check-in, go through Everyday support. Each item opens that thing directly, and the card disappears for good once all four are done.
- Stop the "A new version of Theralink is ready" bar reappearing repeatedly; once dismissed or refreshed it stays away for that version.

## Technical notes
- Landing anchors live in `src/pages/Landing.tsx` and the editorial sections; `FeaturesGrid` needs an `id="features"` wrapper and `HowItWorksDual` its matching id.
- Disclosure links: `src/pages/SecurityPrivacy.tsx`, `src/pages/Trust.tsx`, `src/pages/IncidentResponse.tsx` -> `/security/responsible-disclosure`.
- Public profile: `src/pages/TherapistProfilePage.tsx` (drop credential/verification blocks, keep `public_n` years + approved badge).
- Crisis selector reuses `src/config/crisisResources.ts` and `useCrisisCountry`; policy pages get the same picker.
- Check-in work touches `CheckInFlow.tsx`, the check-in history cards, `QuickCheckInCard.tsx`, and the `personalize-checkin-next-steps` / summary edge functions; adaptive questions get a new AI call keyed on focus areas plus recent check-ins.
- Progress linkage writes theme tags on `user_tool_entries` / activity rows so Progress can group them.
- Tour and first-journey state: `useFirstDayChecklist`, the app tour counters, and the service-worker update banner dismissal key.
- Expected: no schema changes beyond small columns for theme tagging and tour completion if needed.
