
## Plan Overview

Four tasks across UI, data, and a database migration:

1. **Rotating Banner** — collapse PremiumUpgradeBanner, AISupportBanner, ReferralBanner into one component that cycles one at a time
2. **My Circles section** — add a prominent "My Circles" card at the top of the Circles page showing active membership + session details
3. **Dashboard Peer Circles layout check** — verify and tighten the card's grid placement for mobile + desktop (already looks structurally correct; will confirm and polish)
4. **Trauma & Grounding track** — seed a new track + 7 modules via a DB migration

---

### Task 1 — Rotating Promotional Banner

**New file:** `src/components/dashboard/RotatingPromoBanner.tsx`

- Holds an array of 3 banner configs: Premium Upgrade, AI Support, Referral
- Uses `useEffect` + `setInterval` to rotate every 6 seconds (with smooth fade transition via CSS opacity + transition)
- Progress dots at the bottom show which slot is active and allow manual navigation
- Each banner can be individually dismissed (stored in `sessionStorage` so it doesn't re-show mid-session)
- If all 3 are dismissed or user is premium (hides premium + referral banners), render `null`
- Renders as a compact single card (~80px height) replacing the three separate stacked cards

**Used in:** `src/pages/Dashboard.tsx` — replace the three removed banners with `<RotatingPromoBanner isPremium={isPremium} hasRiskFlag={hasRiskFlag} />`

---

### Task 2 — My Circles section on Circles page

**New file:** `src/components/circles/MyCirclesSection.tsx`

Renders only when user has at least one active membership. Shows:

```text
┌─────────────────────────────────────────────┐
│  🟢 My Circle                               │
│  "Anxiety Support A"  · Thursdays 7PM BST   │
│  [Join Session →]    [Leave Circle]         │
└─────────────────────────────────────────────┘
```

- Derives the circle's display name, schedule, next session day, and meeting link from existing `memberships`, `circles`, and `meetingLinks` state already in `Circles.tsx`
- Uses a highlighted card style (`border-primary/30 bg-primary/5`) to stand out
- Placed between the explainer card and the CommunityRulesCard in `Circles.tsx`
- Props passed down: `memberships`, `circles`, `meetingLinks`, `loading`, `onLeave`

**Export added to:** `src/components/circles/index.ts`

---

### Task 3 — Dashboard Peer Circles card layout polish

Reading the current `DashboardMainGrid.tsx`: the PeerCirclesCard is already wrapped in a `div` with `md:col-span-2 lg:col-span-2`. This is correct for a 3-column grid. No structural change needed.

Minor polish:
- Ensure `PeerCirclesCard` text in the non-premium state uses `t()` keys where available (currently has inline English for the fallback text — make consistent)
- No grid changes needed

---

### Task 4 — Trauma & Grounding track (DB migration + recommendation engine update)

**DB Migration:** Insert 1 track + 7 published modules

Track:
- Name: `Trauma & Grounding`
- Description: Understanding trauma responses and building safety through body-based regulation
- Icon: `🌿`
- `track_outcome_statement`: "Feel safer in your body and more in control of your trauma responses"

7 Modules (order_index 1–7, all `published`):

| # | Title | Focus |
|---|---|---|
| 1 | What Happens in Trauma | PTSD psychoeducation — fight/flight/freeze/fawn |
| 2 | Your Nervous System Explained | Window of tolerance, hyper/hypoarousal |
| 3 | 5-4-3-2-1 Grounding | Sensory grounding technique, body-based |
| 4 | Safe Place Visualisation | Imagery-based safety anchor |
| 5 | Body Scan for Safety | Body-based awareness without overwhelm |
| 6 | Building Your Safety Plan | Triggers list, coping steps, support contacts |
| 7 | Moving Forward with Compassion | Integration, self-compassion, next steps |

Each module includes `content_text`, `exercise_text`, `minimum_viable_action`, `low_energy_option`, `time_anchor`, and `supports_silent_mode` where appropriate.

**Recommendation engine update** (`src/components/dashboard/TrackRecommendations.tsx`):
- Add `'trauma'` label to the `goalLabel` map (line ~132) to display "Trauma & Past Events" in recommendation reasons
- Add trauma feeling tags (`triggered`, `flashback`, `numb`, `dissociated`) to tag-based recommendation logic

---

### Files to change

| File | Change |
|---|---|
| `src/components/dashboard/RotatingPromoBanner.tsx` | **Create** new rotating banner |
| `src/pages/Dashboard.tsx` | Import + render `RotatingPromoBanner` |
| `src/components/circles/MyCirclesSection.tsx` | **Create** My Circles section card |
| `src/components/circles/index.ts` | Export `MyCirclesSection` |
| `src/pages/Circles.tsx` | Import + render `MyCirclesSection` |
| `src/components/dashboard/TrackRecommendations.tsx` | Add trauma label + feeling tag logic |
| DB migration | Insert Trauma & Grounding track + 7 modules |
