## Plan

### 1. Rebuild therapist invitations as one reliable flow

**Goal:** every therapist invitation uses one canonical invitation record and one working link, whether the recipient already has an account or not.

- Replace the split “existing account vs external legacy token” behaviour with one `client_invitations` flow for all therapist email invites.
- Make `/invite/:token` the only email destination and ensure `/join/:token` remains a safe redirect fallback.
- Update the invite sender so it always creates a pending invitation with:
  - therapist id
  - invited email
  - optional matched existing user id
  - token
  - message
  - pending/accepted/declined/expired/cancelled status
- Stop creating an active external client relationship as the primary invite state for non-account recipients; convert them to a real client connection only after signup/acceptance.
- For recipients without an account:
  - verify the token before signup
  - show the therapist invitation details
  - send them to account creation with the invite token preserved
  - after signup/sign-in, automatically accept the pending invitation and create/reactivate the therapist-client connection
  - then route to “My therapist” / connected state
- For recipients with an account:
  - email opens invitation details
  - in-app notification opens the same invitation details
  - dashboard invitation card opens the same invitation details
  - Requests / Connections shows the invite and lets them accept or decline
- Fix the Requests/Connections accept/decline bug where the UI currently calls the invitation RPC with the wrong parameter name.
- Make invitation lookup support both matched-account and email-matched pending invites so existing users see the request even if `invited_user_id` was not set at send time.
- Notify the therapist immediately when the client accepts or declines, and refresh therapist-side pending invitation status in realtime.
- Only show “invalid invitation” for genuinely unknown/mistyped tokens; show “expired” only for genuinely expired invitations.
- Add defensive cleanup for older/legacy invite tokens so existing valid links are upgraded or handled gracefully instead of producing 404/invalid states.

### 2. Make invitation status visible to both sides

- In the therapist console clients area, show pending invitation status clearly: sent, expires, accepted, declined, expired, cancelled.
- In client dashboard / notifications / Requests, ensure all pending invitations route to `/invite/:token`.
- After accepting, immediately show the therapist in the client’s connected therapist list.
- After declining, immediately show the updated status to the therapist.

### 3. Turn AI Session Prep into a clinical briefing

**Goal:** replace the shallow summary with a structured therapist briefing that feels like a senior clinical assistant prepared it.

- Rebuild the `generate-session-prep` backend function to gather a broader clinical dataset for the connected client:
  - profile goals and preferences
  - check-ins over a wider window
  - mood, stress, sleep, energy, anxiety/depression-related signals where available
  - “What I’m carrying” / check-in reflections
  - journal/reflection entries
  - captured moments
  - therapeutic tool entries
  - assignments and completions
  - risk flags / safeguarding alerts
  - previous therapist notes
  - previous session dates where available
- Generate a structured briefing with these sections:
  - Client Overview
  - Emotional Timeline
  - What They’re Carrying
  - Reflection Summary
  - Journaling Insights
  - Behavioural Patterns
  - Trigger Analysis
  - Protective Factors
  - Progress Since Last Session
  - Suggested Session Agenda
  - Clinical Timeline
  - Flags
  - AI confidence level
  - clear reminder that therapist judgement remains primary
- Include a chronological “since last session” timeline so the therapist can understand the week quickly.
- Cache the latest generated briefing on the therapist-client relationship as currently done, but store richer structured output so the UI can display sections cleanly instead of one generic text block.
- Keep data access therapist-scoped: only connected therapists can generate/read a client briefing.

### 4. Remove internal values from therapist-facing UI and AI output

- Create one shared formatting layer for internal values, slugs, enums, and arrays.
- Convert values like `calm_my_body` into human clinical language before display or before sending to the AI prompt.
- Apply this formatter to therapist-facing surfaces including:
  - session prep prompts and output
  - TherapistClient profile/goals/check-in tags
  - client list/detail panels
  - pre-session digest components
  - assignments/tool summaries where slugs may appear
- Add safe fallback formatting for unknown values: replace underscores/dashes, title case, and avoid showing raw database identifiers.

### 5. Clean therapist console settings

- Reorganise therapist settings into collapsible sections:
  - Profile completeness
  - Public profile / discoverability
  - Weekly availability
  - Messaging and boundaries
  - Notifications
  - Integrations
  - Account security
  - Data and privacy
  - Help/support
  - Danger zone
- Remove duplicate profile/discoverability fields where the same data is edited in multiple places.
- Make weekly availability prominent and obvious instead of buried inside settings.
- Remove the admin “verification required” requirement from the therapist console flow as requested, while keeping safe account/profile completion requirements where needed.
- Keep profile completeness in settings for editing, not as the primary onboarding task.

### 6. Add profile completeness into therapist signup/onboarding

- Expand therapist signup/onboarding so the required profile-completeness fields are collected up front:
  - professional headshot
  - registration/licence number
  - years of experience
  - modalities
  - languages
  - session formats
  - country
  - timezone
  - hourly rate
  - professional bio
  - who they work best with
  - availability summary / weekly availability
- Keep the settings Profile Completeness card as an edit/review tool after onboarding.
- Align completion scoring between onboarding and settings so therapists do not fill the same information twice.

### 7. Stop the TheraLink loading page flashing when sending messages

- Keep the therapist console mounted while background data refreshes.
- Show small local loading states only where needed instead of returning the full branded splash whenever therapist data refreshes.
- Make chat sending optimistic: the typed message appears immediately, then reconciles with the saved message when the backend confirms.
- Keep the send button spinner small and local to the chat composer only.

### 8. Verification after implementation

- Test invitation flow for:
  - no-account recipient creates account and becomes connected
  - existing-account recipient accepts from email link
  - existing-account recipient accepts from in-app notification
  - existing-account recipient accepts from dashboard/Requests
  - decline path updates therapist status
  - expired token shows expired, not invalid
  - unknown token shows invalid
- Test therapist session prep with a real connected client and confirm the briefing has all requested sections and no raw slugs.
- Test therapist console settings on mobile and desktop, including collapsible sections and weekly availability.
- Test sending a chat message and confirm no full-page TheraLink loading screen appears.