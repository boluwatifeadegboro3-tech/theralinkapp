## 1. Bottom nav: gentle fade

`src/components/MobileBottomNav.tsx`
- Replace `translateY(100%)` slide with **opacity-driven** fade (1 → 0 / 0 → 1) plus a tiny `translateY(0 → 6px)` drift.
- Transition: `opacity 380ms cubic-bezier(0.22,1,0.36,1), transform 380ms cubic-bezier(0.22,1,0.36,1)`.
- When hidden: `pointer-events: none`, `visibility: hidden` (toggled after the transition via `transitionend` or a delayed setter so taps don't land on a fading bar; visible again instantly when showing).
- `will-change: opacity, transform`.
- Raise scroll threshold from 10 → **24px** and add a small debounce (~80ms) on direction change to stop twitching.
- `prefers-reduced-motion`: skip the transition; just flip `visibility`/`opacity` instantly.
- `CaptureFab` (`useBottomNavVisibility`) follows the same fade timing/easing — fade + tiny drift, no slide.
- No layout shift: nav stays `position: fixed`, content padding unchanged.

## 2. Find Support — searchable, filterable therapist list (Part 1)

`src/pages/FindSupport.tsx` — replace the static "Therapists on Theralink" block with a discovery panel:

**Always visible (lead row):**
- Search input "What are you looking for?" — matches against `public_bio`, `public_modality`, `public_focus_areas`.
- Location select — UK regions (London, South East, South West, Midlands, North West, North East, Yorkshire, Wales, Scotland, Northern Ireland) + an **Online / remote** option that filters by `public_session_format` containing `online`.

**"More filters" expander (collapsed by default):**
- What they help with — checkbox chips from the existing client Focus Areas taxonomy (`src/lib/lifeExperiences.ts` / focus-area list): grief, anxiety, relationships, burnout, trauma, identity, parenthood, life transitions, etc.
- Modality — CBT, EMDR, person-centred, psychodynamic, integrative, humanistic, schema (multi-select chips).
- Languages spoken — multi-select chips.
- Session format — In person / Online / Both.
- Accepting new clients — toggle.

**Behavior**
- Live filtering client-side over the RPC results (debounced 200ms on text).
- Empty state copy: *"No therapists match that just yet — our network is growing. You can also explore the official UK directories below."* then the existing BACP/UKCP/BABCP/HCPC cards (which already render below).
- No price, ratings, reviews, or booking calendar.

## 3. Discoverability data model + audit (Part 2)

`supabase/migrations/*` — add the missing public fields the new filters need:
- `profiles.public_focus_areas text[] NOT NULL DEFAULT '{}'`
- `profiles.public_session_format text NOT NULL DEFAULT 'both'` (`in_person` | `online` | `both`)
- `profiles.public_accepting_clients boolean NOT NULL DEFAULT true`

Rewrite `get_discoverable_therapists()` to also return these fields. Visibility rule stays: `discoverable = true AND discoverable_status = 'approved'`.

**Edit-doesn't-hide guarantee.** Today `DiscoverabilitySection` re-sets `discoverable_status='approved'` on every save, so an edit never knocks a therapist off the page. We'll keep that behavior and document it inline; no snapshot table needed. The only ways to disappear are: discoverability toggled OFF, or a first-time profile that hasn't been completed/saved yet (status stays `none`/`pending`).

**Audit.** Verify end-to-end:
- Toggle ON → save complete profile → row has `discoverable=true`, `discoverable_status='approved'` → appears in RPC → appears on `/find-support`.
- Edit profile → status stays `approved` → still appears throughout the save.
- Toggle OFF → disappears.

## 4. Therapist signup awareness (Part 3)

- New component `src/components/therapist/DiscoverabilityIntroCard.tsx`:
  - Headline: *"Want new clients to find you?"*
  - Body copy as specified.
  - Buttons: **Set up my listing** → `/settings?section=discoverability`. **Maybe later** → dismisses.
- Persistence: write `profiles.discoverability_intro_dismissed_at` (new nullable timestamptz column) when either button is clicked, so it only ever appears once.
- Surface point: render the card at the top of the therapist dashboard (above existing content) when `userRole==='therapist'` AND `discoverability_intro_dismissed_at IS NULL` AND `discoverable=false`. The Discoverability section in Settings remains the permanent home.

## Files

- Edit: `src/components/MobileBottomNav.tsx`, `src/components/dashboard/CaptureFab.tsx`, `src/hooks/useBottomNavVisibility.ts` (no API change, just consumers fade), `src/pages/FindSupport.tsx`, `src/components/settings/DiscoverabilitySection.tsx` (add focus areas / session format / accepting toggle inputs), `src/pages/Therapist.tsx` (mount the intro card).
- New: `src/components/findSupport/TherapistDiscoveryPanel.tsx`, `src/components/therapist/DiscoverabilityIntroCard.tsx`.
- Migration: add 4 columns + rewrite `get_discoverable_therapists()`.

## Testing walkthrough (after ship)

1. **As a visitor** at `/find-support`: type "anxiety" → list narrows; pick *London* → narrows further; open "More filters", tick *Online* under session format → only online therapists remain; clear all → full list returns; with no matches the soft empty-state message appears above the UK directory cards.
2. **As an approved discoverable therapist**: open Settings → Discoverability, confirm toggle is ON and status is *Live*. Open `/find-support` in a separate tab → your card appears. Edit your bio → save → refresh `/find-support` → you're still listed.
3. **As a brand-new therapist**: sign up, complete onboarding, land on the therapist dashboard → the *Want new clients to find you?* card appears once. Click **Maybe later** → reload → card is gone, but Settings → Discoverability still shows the full setup.

No business logic outside discoverability is touched.