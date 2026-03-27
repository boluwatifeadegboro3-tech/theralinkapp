

## Personalised & Clean Therapist Dashboard

### Changes

#### 1. Personalised Greeting Bar
Replace the generic "Good morning" with the therapist's nickname from `useAuth().profile`. Add a contextual subtitle that adapts based on client status — e.g. "You have 2 clients needing attention" or "All 5 clients are stable today". Add today's date for professional context.

**File**: `src/pages/Therapist.tsx` (GreetingBar component, lines 45-67)

#### 2. Better spacing and visual hierarchy
- Increase `main` padding from `py-4` to `py-6` and `px-3` to `px-4`
- Add `gap-6` between greeting → stats → subscription → tabs (currently `mb-4` everywhere, feels cramped)
- Greeting card: increase `py-3.5` to `py-5`, add more breathing room
- Stats grid: increase `gap-2.5` to `gap-3`, increase card padding `p-3` to `p-4`
- Tabs section: increase `space-y-4` to `space-y-5`
- Remove the decorative orb from greeting (visual noise)

**Files**: `src/pages/Therapist.tsx`, `src/components/therapist/TherapistStatsGrid.tsx`

#### 3. Cleaner stat cards
- Remove the `ring-1` border effect (too busy with border already present)
- Increase number size from `text-2xl` to `text-3xl` for stronger visual impact
- Add more vertical spacing between icon row and number

**File**: `src/components/therapist/TherapistStatsGrid.tsx`

#### 4. Subscription banner spacing
- Change `mb-4` to `mb-6` for breathing room

**File**: `src/components/therapist/SubscriptionStatusBanner.tsx`

### Technical details

All changes are CSS/layout adjustments plus adding `profile?.nickname` from the existing `useAuth()` hook already imported in `Therapist.tsx`. No new dependencies or database changes needed.

