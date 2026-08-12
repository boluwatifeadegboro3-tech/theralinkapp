# What's still outstanding

I audited every saved plan against the live code and database. Most items have shipped. Below is what genuinely remains, in priority order.

## Confirmed already done (no action needed)
- Guided-track depth: all 185 published modules are rich (avg ~5,800 characters, every module has a low-energy option and a minimum action).
- "Thera wants to ask you something" removed everywhere.
- Therapist discoverability toggle fix (dedicated save routine + verification read).
- Durable dismissals, customisable quick check-in, `/saved` section, connection-request emails, account-deletion confirmation email, therapist bottom bar swap with request badges.

## Still outstanding

### 1. Progress page: the full "Journey" spec (largest gap)
The Progress tab currently renders the Growth page. Present: wheel, timeline, journey months, milestones, mood/feeling summaries. Missing from the agreed spec:
- Time-range selector (7 / 30 / 90 days / all time).
- A "Compare" block: Today vs Last month vs 6 months ago vs When you joined (replacing implicit comparisons).
- Recovery trends: average time to recover after a hard day when you joined vs now, with the percentage faster.
- Wellbeing score out of 100 with a short "why this number" explanation.
- Wins card and track-progress card.
- A "Share with your therapist" card so a client can send a snapshot to their connected therapist.
- Honest empty state for new users instead of thin numbers.

### 2. Role-specific plain-English tool guides
There is no split Client tools / Therapist tools guide. Build two short guides in simple English covering every feature for each role (client: check-in, Thera, journal, skills, tracks, tools, circles, progress, therapist connection, everyday support; therapist: clients, requests, sessions, session prep, notes, assignments, insights, analytics, availability, profile/discoverability, billing), reachable from each role's dashboard.

### 3. Notifications and requests clean-up
- Stop session/connection requests from also creating notification rows; they belong in Requests only.
- De-duplicate historic entries so the same event never appears twice.
- Replace the unlabelled tick/cross icons with labelled "Mark read" and "Dismiss".
- Group notifications by recency with readable group names.
- Once a therapist accepts a session request, the client sees it marked Approved, the confirmed session shows under their Sessions, and the pending row disappears on both sides.

### 4. Tablet layout pass
Client shells (Dashboard, Progress, Journal, Profile, Settings) and the therapist workspace still cap at a phone-width column on tablets, leaving a dead band on the right. Widen the containers and pair sections side by side on tablet only; phone layout untouched.

### 5. Spot-checks to confirm
- Scroll restoration: verify one source of truth in practice across browser Back, in-app Back and delayed card rendering.
- Guided-track feedback ("Did this help?") after marking a module complete — confirm the earlier crash is gone.
- Saved-work items keyed by module rather than track, so completed items never reappear.

## Suggested order
1. Progress page completion (biggest user-visible gap)
2. Notifications and requests clean-up
3. Tablet layout pass
4. Role guides
5. Spot-checks

## Technical notes
- Progress work extends `src/pages/Growth.tsx` and `src/components/growth/*` with new `RangeSelector`, `CompareCard`, `RecoveryTrendsCard`, `WellbeingScoreCard`, `WinsCard`, `TrackProgressCard`, `ShareWithTherapistCard`; data from an extended `useGrowthData` covering all-time history. No schema change expected.
- Notification suppression happens at row-creation in the session/connection request flows plus a filter in `useNotifications`, so historic duplicates disappear too.
- Tablet changes are Tailwind container/grid adjustments only.
- Guides are static content components rendered from each role's dashboard entry point.
