# Sessions, requests, clients, progress, auth polish and a rebuilt Founder Dashboard

Two parts: a set of targeted fixes across the therapist and client app, then a full restructure of the Founder view with an AI Copilot briefing.

## Part 1 — Targeted fixes

### 1.1 Sessions must always show every booked and upcoming session
The Sessions view currently reads only `therapist_client_video_sessions`. Sessions created from an approved request, and sessions where the client row is missing from the loaded caseload, can fall outside the Today/Upcoming buckets or render with a "Client" placeholder. Changes:
- Load sessions for the therapist regardless of which clients are currently loaded, and resolve names from a lookup fetched alongside them.
- Bucket by end time, not start day, so an in-progress session stays in Today and a scheduled session in the future always lands in Upcoming.
- Keep the tab counts live via the existing realtime subscription, and show cancelled sessions in Past rather than dropping them.

### 1.2 "Could not cancel this session" (second image)
Cancelling from the Requests inbox updates the session request row and then the linked video session. The failure will be identified by reading the real Postgres error rather than the swallowed generic toast: the handler currently discards `error.message`. The fix is to surface the real message, and to route the cancel through a single server-side path that updates request + video session together so a policy that blocks one of the two updates can no longer half-fail. Confirmed-session cancellation must also notify the client.

### 1.3 Client filter chips overflow (third image)
The Risk / Trending up / Trending down / Stable chip row wraps awkwardly on mobile. Make it a single horizontally scrollable strip with even spacing and no clipped labels, matching the workspace tab strip already used elsewhere.

### 1.4 One "Add client" entry point
Keep "Invite a client" at the top of Clients; remove the second add-client control lower in the list.

### 1.5 Requests inbox is too crowded
- Split the inbox into two clearly separated sections with their own headings: **Connection requests** and **Session requests**, with real visual distance between them (section headers, spacing, subtle divider) instead of one mixed list behind chips.
- Reduce the filter chips to what each section needs (status only).
- Add a collapsed **Past requests** section folded at the bottom, holding declined / cancelled / expired / completed items.
- Tighten the request card: name and type on one line, time and age muted underneath, one primary action plus an overflow.

### 1.6 Progress: Your trends, Then and now, Wellbeing wheel must always read correctly
Audit the three blocks on the Journey/Progress page so each either shows a real value or an explicit "not enough data yet" state — never a blank, a zero, or a stale number. This includes verifying the underlying queries return rows for the signed-in user and that the wheel renders every dimension with a defined score.

### 1.7 Password guidance and Remember me
- Show the password rules inline (minimum length and any other enforced rule) on sign-up and on the reset-password screen, with live validation, so users never hit a server error first.
- Make "Remember me" actually control session persistence, and keep the box ticked state across reloads.

### 1.8 "Recommended for you right now" 404s
Every card must resolve to a route that exists. Validate each resolved destination against the app's route table before rendering; anything unresolvable becomes an off-app action card instead of a dead link. The whole section starts folded, with a count in the header.

## Part 2 — Founder Dashboard restructure

Replace the current single-page Founder view with a sectioned dashboard. Top of the page is the AI Copilot briefing; everything else sits under a section switcher.

### 2.1 Founder AI Copilot (first thing on the page)
A daily briefing generated once per day and cached:
- **Yesterday** — plain-language bullet list of the day's numbers (signups, therapists, growth %, onboarding completion, check-ins, journals, AI conversations, subscriptions started/cancelled, top concern, therapist searches, connections, deletions).
- **Key insights** — why the changes matter (drop-off points, rising features, conversion below normal, fastest-growing concern, channel retention differences).
- **Recommendations** — concrete actions tied to the numbers.
Also a free-text box to ask the copilot questions about the platform's data.

### 2.2 Sections
1. **Business overview** — the metric cards listed in the request.
2. **Live activity feed** — realtime stream of signups, onboarding completions, upgrades, therapist accounts, connections, check-ins, AI conversations, journals, reflections, deletions, verifications, subscription events; filterable by Users / Therapists / Payments / AI / Referrals / Admin / System.
3. **User growth** — daily/weekly/monthly signups, DAU/WAU/MAU, returning, retention, churn, growth rate.
4. **Engagement** — feature usage counts, streaks, session length, sessions per user, most and least used features.
5. **Therapists** — totals, pending vs verified, new today, activity, average rating, most active, response time, connected clients, retention.
6. **Clients** — totals, free vs premium, new vs returning, looking for a therapist, connected, deleted, average wellbeing score, mood trends, common goals.
7. **Revenue** — today/week/month, MRR, ARR, conversion, renewals, cancellations, failed payments, refunds, LTV, ARPU.
8. **AI** — conversations, average length, satisfaction, common topics, crisis detections, response time, errors, daily cost.
9. **Support** — tickets, bug reports, feature requests, user and therapist reports, crashes, response time, common issues.
10. **Founder notifications** — alerts for error spikes, deletion spikes, failed payments, milestone days, first subscription of the day, new five-star review, new therapist, signup records.
11. **User journey funnel** — visitors → account → onboarding → first check-in → first journal → AI conversation → therapist search → therapist connection → premium, with drop-off percentages at each stage.
12. **User search** — search any user or therapist and see profile, status, joined, last active, subscription, therapist connection, mood history, journal/reflection/AI counts, support history, reports, device, country, referral source.
13. **Geography and acquisition** — users by country and city, platform, device type, traffic source, campaign source.

### 2.3 Data honesty
Some of these have no source in the database today (app version, crashes, city, device type, AI cost, AI satisfaction, response times, refunds/failed payments unless Stripe events are stored). For each of those the plan is: add the capture where it is cheap and safe (platform/device/country/app version at session start, AI latency and token cost per call, support ticket and bug report records), and where capture is not yet possible show an explicit "not tracked yet" state rather than a fabricated number. No metric will display a made-up value.

## Technical notes
- Sessions: widen the query in `TherapistSessionsView` and add a name lookup independent of `activeClients`; bucket on `end = scheduled_for + duration`.
- Cancel: surface `error.message` in `SessionRequestsCard.cancelClientSession`, and move the two-row update into a security-definer RPC so it is atomic.
- Clients: scrollable chip strip in `ClientsTab`, remove the secondary add-client button.
- Requests: restructure `SessionRequestsCard` into `ConnectionRequestsSection`, `SessionRequestsSection` and a collapsible `PastRequestsSection`.
- Recommendations: validate resolved paths against the route list in `App.tsx` inside `useAdaptiveRecommendations`; add a collapsed default to `AdaptiveRecommendationsCard`.
- Auth: password policy helper shared by sign-up and `ResetPassword`; persist the remember-me choice and pass it to the auth client's storage mode.
- Founder: split `src/pages/Founder.tsx` into `src/components/founder/*` section components; extend the `founder_dashboard_data` RPC (or add focused RPCs per section) for the new metrics; new edge function `founder-copilot-briefing` using Lovable AI to produce the daily briefing, cached per day; new tables for founder notifications, support tickets/bug reports, and per-session device/geo capture where missing.

## Suggested order
Part 1 first (small, user-visible fixes), then Founder sections 1-3 and the Copilot, then the remaining Founder sections.
