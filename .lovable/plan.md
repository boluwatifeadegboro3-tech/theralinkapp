## Founder view live data + therapist activation flow

### 1. Founder view — confirm live data, hide "Find a therapist"
- `public.founder_dashboard_data()` already returns live records. Add a small "Live data" caption beside "Last refreshed" on `/founder` so it's unambiguous at a glance.
- Hide all client-facing entry points to the therapist marketplace until further notice:
  - Remove the "Find a therapist" card/link from `src/pages/Dashboard.tsx` and any client sidebar/nav surface (search: `TherapistMarketplace`, `find-a-therapist`, `/therapist-marketplace`)
  - Keep the `/therapist-marketplace` route mounted so existing invite/profile links don't break — just no UI surfaces it
- No layout change to the founder PDF design. No outreach section.

### 2. Guided "invite your first client" flow after therapist onboarding
- New component `src/components/therapist/FirstClientGuide.tsx` — a single-screen modal mounted in the therapist console layout.
- Trigger: therapist lands on `/therapist` AND has an approved application AND has zero rows in `therapist_clients` + `therapist_invite_tokens` AND hasn't dismissed the prompt.
- One card, no tabs, no progress bar:
  - Headline: "Add your first client. Takes 30 seconds."
  - Sub: "We'll send them a private invite. You can change everything later."
  - Three fields, autofocus on first: **Client first name**, **Client email**, **Optional note** (pre-filled with a warm default the therapist can edit).
  - Primary button: **"Send invite"** — wires into the existing invite mutation (same one `InviteClientDialog` uses).
  - Tiny secondary link: "Skip for now" → sets `profiles.dismissed_first_client_prompt = true` so the modal stops auto-opening. The empty-state card in step 3 still shows.
- On success: toast + close modal + the new pending client appears on the dashboard.

### 3. Empty-state nudge on the therapist dashboard
- In `src/components/therapist/dashboard/TherapistDashboardView.tsx`, when `activeClients.length === 0` AND there are no pending invites, replace the entire body (stat grid + two-column layout) with one card:
  - Title: "Add your first client to see TheraLink work."
  - Sub: "Your dashboard fills in the moment a client checks in. One step."
  - Single CTA button: **"Add your first client"** → opens the same `FirstClientGuide` modal from step 2.
  - One muted link beneath: "Browse the console anyway" → reveals the normal (empty) dashboard.
- Card disappears the moment a client invite (pending or active) exists.

### Technical details

**Files touched**
- `src/pages/Founder.tsx` — add "Live data" caption
- `src/pages/Dashboard.tsx` + client nav components — hide marketplace entry points
- `src/components/therapist/dashboard/TherapistDashboardView.tsx` — empty-state branch
- Therapist console page (`src/pages/Therapist*.tsx` — the page that renders `TherapistDashboardView`) — mount `FirstClientGuide`
- New: `src/components/therapist/FirstClientGuide.tsx`
- New: `src/components/therapist/TherapistEmptyState.tsx`

**Database (single small migration)**
- Add column `profiles.dismissed_first_client_prompt boolean not null default false`.
- No other schema changes. Invites continue to use the existing `therapist_invite_tokens` flow.

**Out of scope**
- No personal re-engagement / outreach drawer.
- No founder-view layout changes beyond the caption.
- No removal of the marketplace route, only its UI surfaces.
- No design-system token changes.
