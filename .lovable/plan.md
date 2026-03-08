
## Summary of All Changes

There are 4 distinct areas to address:

---

### 1 — Get Started: Replace with Welcome Popup → Feature Explorer

**Current behaviour**: `GettingStartedChecklist` auto-slides in after 3s as a drawer. When items are clicked, users go directly to individual routes.

**Requested behaviour**:
- On first visit, show a **welcome popup/modal** (not the bottom drawer).
- The popup has a CTA "Explore Features" that navigates to `/guide` (AppGuide page).
- The floating "Get Started" pill (collapsed state) also navigates to `/guide` when clicked — not opens the drawer.
- The checklist drawer is removed (the `/guide` page IS the checklist/explorer).

**Changes**:
- **`GettingStartedChecklist.tsx`**: Replace drawer with a centred welcome modal that auto-shows after 2s. It says "Welcome to Theralink 👋" with a short blurb and a single "Explore Features →" button that goes to `/guide`. Dismissable with X. Stored in localStorage so it shows once.
- The floating pill (if dismissed the modal but not "explored") still shows and navigates to `/guide` on click.

---

### 2 — AppGuide `/guide` page: Rename + Add All Features

**Current**: Title is "I'm Feeling..." and content is feeling-based pathways + basic feature cards.

**Requested**: 
- Rename the section from "What do you need right now?" / "I'm Feeling..." to something like **"Explore Theralink"** or **"Everything Available to You"** — making it clear this is a feature discovery page.
- Add ALL app features as clickable cards:
  - Daily Check-In → `/check-in`
  - AI Support Chat (Thera) → `/support-chat`
  - Skill Library → `/skill-library`
  - Guided Tracks → `/tracks`
  - Peer Circles → `/circles`
  - Emergency Calm → `/emergency-calm`
  - Journal → `/journal`
  - My Progress → `/activity`
  - Reflections → `/reflections`
  - Find a Therapist → `/therapists`
  - Stability Sprint → `/stability-sprint`
  - Get Help Resources → `/get-help`
  - Feeling Pathways (keep but rename section to "Not sure where to start? Go by how you feel")
- Each card shows: icon, title, 1-line description, and navigates on click — all working.

---

### 3 — Fix AppTour freeze (third image)

**Issue**: The tour tooltip appears but the page freezes/becomes unresponsive. Looking at `AppTour.tsx`, the overlay uses `pointerEvents: 'auto'` on the whole fixed overlay, which **blocks all scroll and interaction on the page** — including the dashboard's own scroll container. The clipPath cutout only visually shows the element but the pointer event blocking covers everything.

**Fix**:
- Change the overlay backdrop `div` to `pointer-events: none` on the outer wrapper.
- Keep `pointer-events: auto` only on the backdrop click target (which closes the tour) and the tooltip itself.
- Or simpler: convert the tour from a page-blocking spotlight overlay to a **lightweight modal-style popup** that appears at the bottom/centre without freezing the page. Since the tour is already cancellable with X/Skip, simplifying it to a non-blocking card overlay resolves the freeze.

The safest fix: set `pointer-events: none` on the outer `motion.div` wrapper, and only apply `pointer-events: auto` to the tooltip card itself. The semi-transparent backdrop stays visual-only. Clicking anywhere (including outside the tooltip) should NOT be blocked.

---

### 4 — Therapist Console: Major Feature Upgrade

The 10 requested features map to the existing console structure plus several new tabs. Here's the mapping plan:

**Existing tabs to keep/enhance**:
- `Clients` → already exists, keep
- `Assignments` → maps to Feature 7 (Therapist-Assigned Exercises), keep + improve label
- `Session Prep` → maps to Feature 6, keep + enhance with the snapshot layout (key triggers, emotional spikes, suggested discussion points)
- `Moderation`, `Verification`, `Subscription` → keep as-is

**New tabs to add**:
- **Insight Dashboard** (Feature 5) → New tab `insights` — shows emotional trend graphs (using recharts), trigger frequency, regulation tool usage per client. Uses existing `get_client_checkins_for_therapist` RPC.
- **Workspace** (Feature 10) → New tab `workspace` — private session notes, treatment goals, therapy milestones, client progress observations. Uses existing `SessionNotesEditor`/`SessionNotesHistory`.
- **Crisis Alerts** (Feature 9) → Already partially exists via `risk_flags`. Add a dedicated `crisis` section within the Clients tab (high-risk clients at the top) and surface it in the stats grid. The `RiskFlagClientCard` already exists for this.

**Features 1–4 and 8 (client-side features)**: These are features the CLIENT uses (emotional check-in, spiral tracking, regulation toolkit, journal, pattern engine). They already exist in the app as:
- Feature 1 → `/check-in` (existing)
- Feature 2 → Spiral sessions (existing)
- Feature 3 → `/emergency-calm` + `/skill-library` (existing)
- Feature 4 → `/journal` + `/reflections` (existing)
- Feature 8 → `My Progress` / Activity page (existing)

The therapist console already SHOWS the output of these (check-in data, mood trends, risk flags). So for the therapist side, what's new is:

**Therapist Console Tab Changes**:

| New Tab | Content |
|---|---|
| **Insight Dashboard** | Per-client mood trend charts + trigger frequency (recharts), weekly summaries |
| **Workspace** | Private session notes (SessionNotesEditor) + treatment goals + therapy milestones per client |

**Improved existing tabs**:
- **Session Prep** — Add "Session Snapshot" cards: weekly emotional overview, key triggers, major spikes, regulation attempts, reflection highlights, suggested discussion points (the AI can generate these)
- **Assignments** — Relabel to "Exercises & Assignments", add exercise scheduling, client response review

**Updated tab list**:
```
Clients | Exercises | Insight Dashboard | Session Prep | Workspace | Moderation | Verification | Subscription
```

**New components to create**:
- `TherapistInsightDashboard.tsx` — recharts mood trend per client, trigger frequency bar chart, regulation tool usage
- `TherapistWorkspace.tsx` — wraps SessionNotesEditor + SessionNotesHistory + a simple treatment goals tracker (goals stored in `therapist_clients.settings` JSONB, no new table needed)

### Files Changed

| File | Change |
|---|---|
| `src/components/onboarding/GettingStartedChecklist.tsx` | Replace drawer with welcome modal → navigate to /guide |
| `src/pages/AppGuide.tsx` | Rename sections, add all feature cards |
| `src/components/onboarding/AppTour.tsx` | Fix pointer-events freeze |
| `src/pages/Therapist.tsx` | Add new tabs: Insight Dashboard + Workspace |
| `src/components/therapist/TherapistInsightDashboard.tsx` | New: per-client charts + summaries |
| `src/components/therapist/TherapistWorkspace.tsx` | New: session notes + treatment goals |
| `src/components/therapist/index.ts` | Export new components |
