## Plan

### 1. Stop the mobile header vibration
- Replace the dashboard header’s sticky positioning with a fixed, viewport-stable header on mobile.
- Add matching top padding to the dashboard shell/content so nothing hides underneath it.
- Keep desktop/tablet layout aligned with the existing sidebar/header structure.
- Remove remaining inline hardcoded menu button colours in the header and use theme tokens/classes instead.

### 2. Make Today’s Focus update when “what I’m carrying” changes
- Update the save flow so after the user changes Carrying tags, the app waits for the new focus plan generation instead of firing it in the background and immediately showing stale data.
- Pass the selected carrying labels/IDs directly into the regeneration request so the backend does not depend only on a delayed profile read.
- Make the action list visibly enter a generating state, then replace the four actions from the fresh backend response.
- Update the focus-plan function to accept explicit carrying IDs/custom text, prioritise them in scoring, and upsert fresh same-day actions.

### 3. Clarify therapist value proposition on the homepage
- Update the therapist hero copy so the first message says TheraLink helps therapists:
  - support clients between sessions,
  - grow their practice,
  - reduce admin,
  - gain pre-session insight.
- Add a prominent “Why therapists use TheraLink” section before feature-heavy sections.
- Add clear “Available internationally” messaging near the therapist hero/benefits.

### 4. Separate the two therapist value propositions
- Add two distinct therapist landing sections:
  - **Support Existing Clients**: invite clients, receive secure updates, get session context, improve continuity.
  - **Grow Your Practice**: public profile, discovery, connection requests, control who you work with.
- Make discovery explicit instead of hidden inside general practice-management copy.

### 5. Add a simple therapist “How it works” section
- Rework the therapist how-it-works flow into five plain steps:
  1. Create your therapist profile.
  2. Invite your existing clients.
  3. Receive secure updates between sessions.
  4. Be discovered by new clients.
  5. Deliver more informed, continuous care.

### 6. Add international client-control fields to therapist onboarding/profile
- Add therapist onboarding fields for:
  - countries they accept clients from,
  - online / in-person / both session format messaging.
- Add the same editable fields to the therapist profile settings so therapists can update them later.
- Show these details on the public therapist profile so clients can see where the therapist accepts clients from and how they work.
- Update discovery filter copy from UK-only language to international language.

### Technical details
- Likely frontend files: `DashboardHeader`, dashboard shell/page layout, `YourPathTodayCard`, `useFocusActionPlan`, therapist landing components, `TherapistSignup`, `TherapistProfileView`, `TherapistProfilePage`, and therapist discovery panel.
- Backend/function work: update `generate-focus-plan` request handling to accept explicit carrying context.
- If storing “countries accepted from” requires a new column, add a small backend migration with RLS-safe grants/policies preserved.
- Validate by checking the dashboard on mobile dimensions, changing Carrying from one topic to another, and reviewing the therapist landing/onboarding/profile flows.