# Theralink: Journey Progress page, tablet layout, and therapist request/notification cleanup

## 1. Tablet: use the whole screen

On tablets (especially landscape) inner content is capped narrow, leaving a large empty band on the right.

- Widen the client page shells (Profile, Progress/Growth, Dashboard, Journal, Settings) so the content column grows with the viewport instead of stopping at a phone-width column.
- Keep phone layout untouched; on tablet, sections that pair well (e.g. profile + stats, trends + wheel) sit side by side rather than stacking with dead space.
- Same for the therapist workspace body.

## 2. Loading screen: no flash or blink

- Remove the pulsing/breathing animation on the wordmark underline and replace it with a single, smooth, continuous sweep that never resets abruptly.
- Ensure only one loader ever mounts: the HTML boot loader hands off to the React splash with no gap and no re-mount between route changes, so the screen never blinks.

## 3. Progress page redesign: "Your Mental Wellbeing Journey"

Replaces the current weekly-statistics page. New order, top to bottom:

1. **Hero** — "Your Mental Wellbeing Journey" / "See how you've grown since joining Theralink."
2. **Overall Progress** — one headline number: Mental Wellbeing +18% since joining, with a plain-English sentence. Computed from mood, stress, reflections, coping tools, consistency, goals, therapy engagement, wellbeing dimensions.
3. **Wellbeing Score** — an overall score out of 100 with change since joining, plus a short "why this number" explanation.
4. **Wellbeing Timeline** — a vertical, scrollable story from "Joined Theralink" to "Today", with real events (first reflection, first streak, first therapy session, sleeping better, anxiety decreasing).
5. **Your Trends** — mood, stress, sleep, reflection, anxiety, confidence, resilience, each with a direction word ("Improving", "Decreasing") and percentage.
6. **Wellbeing Wheel** — a radar/wheel of Calm, Sleep, Energy, Mood, Social, Anxiety, Reflection, Confidence, Resilience, with a faint outline showing where the user started so expansion is visible.
7. **Recovery Trends** — average recovery time when they joined vs today, with the percentage faster.
8. **Personal Insights** — human-voiced paragraphs, not averages.
9. **Milestones** — earned badges (first reflection, 7-day streak, 100 reflections, first therapy connection, lowest stress month, happiest week, goal achieved), locked ones shown greyed.
10. **Compare** — Today vs Last month vs 6 months ago vs When you joined, replacing the Week/Month toggle.
11. **Closing encouragement** — "Look how far you've come" with counted totals and "Every small step mattered. Keep going."

Empty/new-user state: show the journey with the first milestone reached and honest "not enough history yet" copy instead of fake numbers.

## 4. Simple-English tool guides

- Rewrite feature descriptions in the app guide in plain, short English.
- Split the guide into two versions: **Client tools** (check-in, Thera, journal, skills, tracks, tools, circles, progress, therapist connection, everyday support) and **Therapist tools** (clients, requests, sessions, session prep, notes, assignments, insights, analytics, availability, profile/discoverability, billing).
- Each list covers everything available to that role and is reachable from that role's dashboard.

## 5. Invite-link signup

When a client arrives from a therapist invite link, skip the "Are you currently working with a therapist?" step entirely and instead show a confirmation line: "You'll be connected to [Therapist name] after you finish signing up."

## 6. Therapist: invite clients any time

Add a persistent "Invite a client" button in the Clients section header, shown whether or not the therapist already has clients.

## 7. Requests, sessions, and notifications cleanup

**Requests is the single home for anything needing action:**
- Session requests made from a therapist's weekly availability appear in **Requests**, not only in notifications.
- The Requests tab in the therapist bottom bar and sidebar shows a **count badge** of items awaiting action.

**Notifications become quieter:**
- Session requests and connection requests stop generating notification entries; they live in Requests. Notifications keep only things that don't need a decision (client signals, approvals, platform updates).
- De-duplicate: the same event never appears twice (the current "Client update / New session request" duplicate of "Session Request" is removed).
- Replace the unlabelled tick and cross icons with clear labelled actions: "Mark read" and "Dismiss".
- Group and order notifications by recency with readable group names.
- Anything addressed to a therapist routes to the therapist dashboard's notifications, never the client dashboard's.

**Bottom bar swap:** Profile moves into the "More" sheet; Notifications takes its place in the therapist bottom bar.

**Accepted sessions:** once a therapist accepts a session request, the client sees it marked **Approved** and the confirmed session appears under their Sessions, with the request removed from the pending list on both sides.

## Technical notes

- Progress rebuild lives in `src/pages/Growth.tsx` plus new components under `src/components/growth/` (journey timeline, wellbeing wheel, trends grid, recovery card, milestones, comparison). Data comes from an extended `useGrowthData` covering all-time history rather than 7/30 days, aggregating check-ins, reflections, tool entries, goals, dimensions and session history.
- Wellbeing score and recovery time computed client-side from existing tables; no schema change unless milestone history needs persistence, in which case milestones are derived on read rather than stored.
- Requests badge derives from pending `session_requests` + connection requests via a shared count hook, wired into `TherapistBottomNav` and `TherapistSidebar`.
- Notification suppression is done where the rows are created (session/connection request flows) plus a filter in `useNotifications`, so historical duplicates disappear too.
- Layout width changes are Tailwind container/grid adjustments only.
