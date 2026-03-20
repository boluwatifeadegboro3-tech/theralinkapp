
## Settings, Dashboard, Spiral & Tracks — Multi-change Plan

### Changes overview (8 distinct fixes)

---

### 1. Settings — Remove ProgressReportGenerator
**File:** `src/pages/Profile.tsx`
Remove line: `<ProgressReportGenerator userName={nickname || 'User'} />` and its import.

---

### 2. Settings — GoalSettings renamed to "Focus Areas" and always editable
**File:** `src/components/settings/GoalSettings.tsx`
- Rename title from "What I'm Working On" to "Focus Areas"
- Remove the "Edit" button — show the goal grid always in edit mode inline, auto-save on toggle (no cancel/save buttons needed — each click saves immediately via debounce or on-click)
- This makes it feel like tappable chips, not a modal flow

---

### 3. Settings — Make sections collapsible (accordion)
**File:** `src/pages/Profile.tsx`
Wrap the following sections in a `Collapsible` (Radix, already in project) with a chevron toggle:
- Location & Timezone (`LocationSection`)
- Notifications (`NotificationSettings`)
- Theme & Voice (`AppearanceSettings`) — these are two cards inside one component, wrap together
- Language (`LanguageSettings`)
- More Features card
- Console Access card (role-gated)
- Privacy & Data (`PrivacySettings`)

Keep always-visible (not collapsible): Subscription, Referral, Profile, Focus Areas (Goal Settings), Security, Feedback, Account/Sign-out, Danger Zone, Save button, Achievements.

---

### 4. Settings — Remove "Export My Data" from PrivacySettings
**File:** `src/components/settings/PrivacySettings.tsx`
Remove the entire "Export My Data" row (the `handleExportData` function, the `exporting` state, and the export button row in the JSX). Keep only "Clear Check-in History".

---

### 5. Dashboard — Remove "Guided tracks" tile, add "Chat with Thera"
**File:** `src/pages/Dashboard.tsx`
In `SUPPORT_TILES`, remove the `tracks` tile and change the `crisis` tile to route to `/get-help` instead of `/emergency-calm`. Add a "Chat with Thera" tile. The grid already has a Chat with Thera card above, but the tile in the support grid should also have it so users have a persistent access point.

Actually re-reading: the request says "remove guided tracks in your progress and replace with chat with Thera" — the "your progress" here refers to the support tiles / dashboard layer (not the /progress page). And "crisis support should lead to emergency lines alone" means `/get-help` not `/emergency-calm`.

Changes to `SUPPORT_TILES`:
- Remove `tracks` tile (id: 'tracks') 
- Change `crisis` tile `to` from `/emergency-calm` → `/get-help`
- Add a new tile: `{ id: 'thera', label: 'Chat with Thera', description: '24/7 support from your AI companion', to: '/support-chat', icon: <MessageCircle> }`

---

### 6. Dashboard — Add colours back to the hero arch
**File:** `src/pages/Dashboard.tsx`
The hero arch `bg-primary/8` is very faint. The user wants colours back. Change the hero arch background to use a richer gradient:
```
bg-gradient-to-br from-primary/20 via-primary/10 to-accent/15
```
Also add back a subtle coloured treatment to the support tiles and today's motivation card — increase opacity from `/6` to `/12` for the motivation card background.

---

### 7. Spiral — Countdown centred in the viewport
**File:** `src/components/emergency/spiral-v2/InterruptPhase.tsx`

Current: `flex flex-col items-center justify-center bg-background px-6 pb-8` — the `justify-center` is there but the container has no height, so it aligns to the top of its parent.

Fix: Add `min-h-screen` (or `h-full`) to the wrapper div so `justify-center` has space to work:
```tsx
<div className="flex flex-col items-center justify-center min-h-screen bg-background px-6 pb-8 select-none">
```
Also need to check what wraps `InterruptPhase` — look at `SpiralSessionModal.tsx`.

---

### 8. Guided Tracks — Fix horizontal overflow on mobile
The tracks components use `max-w-2xl mx-auto` with `px-4` which should be fine. The actual overflow is likely in `ModuleContent.tsx` lesson navigation row or `TrackDetailView` header. 

Looking at `TrackDetailView`: `<div className="flex items-center gap-4 mb-4">` with `w-14 h-14` icon + `h1 text-2xl` — this might overflow on narrow screens.

Fix: In `TrackDetailView.tsx`, the flex header: wrap to `flex-wrap` and add `min-w-0` on the text div. Also in `ModuleContent.tsx` the lesson navigation footer could be tight — add `gap-2` and ensure buttons don't have fixed min widths.

Check `TracksHeader.tsx` as well since it appears at top of the Tracks page.

---

### Files to change

| File | Changes |
|---|---|
| `src/pages/Profile.tsx` | Remove ProgressReportGenerator, add Collapsible wrappers to 7 sections |
| `src/components/settings/GoalSettings.tsx` | Rename to "Focus Areas", make always-editable with instant save |
| `src/components/settings/PrivacySettings.tsx` | Remove Export My Data row |
| `src/pages/Dashboard.tsx` | Remove tracks tile, fix crisis tile to /get-help, add Thera tile, restore hero colours |
| `src/components/emergency/spiral-v2/InterruptPhase.tsx` | Add `min-h-screen` to centre countdown |
| `src/components/tracks/TrackDetailView.tsx` | Add `flex-wrap min-w-0` to header, prevent horizontal overflow |
| `src/components/tracks/ModuleContent.tsx` | Ensure lesson navigation doesn't cause overflow |

