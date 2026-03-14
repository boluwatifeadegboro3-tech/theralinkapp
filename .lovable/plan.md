
## What's being fixed and added

### 1. Fix the 404 / homepage routing issue
**Root cause**: `src/pages/Index.tsx` exists but is not registered in `App.tsx` — it's an orphaned file that calls `navigate('/')` creating a potential loop. The `/` route correctly points to `Landing`, so `Index.tsx` can be deleted or replaced with a clean redirect to `Landing`. Additionally, the published URL at `theralinkapp.lovable.app` may 404 on deep links because the SPA isn't configured to fall back to `index.html`. The fix:
- Delete the unused `Index.tsx` (it's never imported in `App.tsx`, but it's dead code that could confuse)
- Ensure `public/_redirects` (or equivalent) exists so all routes fall back to `index.html` on the Vite SPA

### 2. Add Trauma & PTSD support
Four touch-points to update:

**A. Onboarding goals** (`GoalSelector.tsx`)
Add `trauma` as a selectable goal: `{ id: 'trauma', label: 'Trauma & Past Events', icon: '🛡️' }`

**B. Track recommendations mapping** (`TrackRecommendations.tsx`)
Add `'trauma': ['trauma', 'ptsd', 'safety', 'grounding']` to `GOAL_TO_TRACK_KEYWORDS`

**C. Thera micro-moment messages** (`TheraMoment.tsx`)
Add a `trauma_checkin` trigger type with warm, grounding-focused messages like:
- "You're safe right now. One breath at a time."
- "That was brave to name. You don't have to carry it all today."

**D. Landing page tracks list** (`Landing.tsx`)
Add "Trauma & Emotional Safety" to the 12 tracks displayed on the landing carousel (slide 5), making it 13 visible tracks

**E. Add trauma trigger in check-in** (`CheckIn.tsx`)
If the user selects trauma-related tags during check-in, trigger the `trauma_checkin` Thera moment

### Files to change
- `src/pages/Index.tsx` — replace with redirect to Landing (or delete)
- `src/components/onboarding/GoalSelector.tsx` — add trauma goal
- `src/components/feedback/TheraMoment.tsx` — add `trauma_checkin` trigger + messages
- `src/components/dashboard/TrackRecommendations.tsx` — add trauma keyword mapping
- `src/pages/Landing.tsx` — add Trauma & Emotional Safety to track list
- `src/pages/CheckIn.tsx` — fire `trauma_checkin` Thera moment on relevant tags
- `public/_redirects` — ensure SPA fallback is in place
