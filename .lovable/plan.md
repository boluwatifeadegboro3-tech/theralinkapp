

## Clean & Modern Therapist Dashboard Redesign

### Problems identified from screenshot
- Stats grid uses 2-column layout on mobile with 5 cards, leaving an orphaned card at the bottom
- Cards are tall with wasted whitespace — icon + text layout is verbose
- 8 tabs overflow horizontally with no visual hierarchy
- No welcome/greeting area — jumps straight to stats
- Overall feel is functional but cluttered, not "clean clinical"

### Design approach
Align with the existing Theralink design system (forest green, minimal, clinical calm) while making the therapist view feel like a professional practice tool.

### Changes

#### 1. Redesign TherapistStatsGrid — compact horizontal strip
Replace the 2x3 card grid with a **single-row scrollable stat strip** on mobile (2x2 grid on tablet+). Each stat becomes a compact pill: icon + number + label on one line. Removes the sub-text to reduce noise — the detail lives in the tabs.

On mobile: horizontal scroll strip with snap points, 4 visible stats.
On desktop: stays as a row of 5.

**File**: `src/components/therapist/TherapistStatsGrid.tsx`

#### 2. Simplify tab navigation — icon tabs with labels
Replace the 8-item horizontal scroll TabsList with a **grouped approach**:
- Primary tabs (clients, workspace, insights) get prominent placement
- Secondary tabs (moderation, verification, subscription) move into a "More" dropdown or settings area
- Tabs get icons + shorter labels on mobile

**File**: `src/pages/Therapist.tsx` (TabsList section)

#### 3. Add a quick-glance greeting bar
Below the header, add a subtle one-liner: "Good morning — 1 client needs attention" or "All clients stable" as a contextual summary. Replaces the need to scan all stat cards.

**File**: `src/pages/Therapist.tsx` (new section between header and stats)

#### 4. Tighten spacing and card styling
- Reduce `py-8` main padding to `py-5` on mobile
- Stats grid `mb-8` → `mb-5`
- Subscription banner gets slimmer padding
- Cards use slightly smaller border-radius and tighter padding

**Files**: `src/pages/Therapist.tsx`, `src/components/therapist/TherapistStatsGrid.tsx`, `src/components/therapist/SubscriptionStatusBanner.tsx`

#### 5. Header cleanup
- Remove redundant "THERALINK" text (logo is sufficient)
- Keep badge, notification bell, and quick-actions
- Tighten padding

**File**: `src/components/therapist/TherapistHeader.tsx`

### Summary of file changes

| File | Change |
|---|---|
| `src/components/therapist/TherapistStatsGrid.tsx` | Redesign to compact stat cards, 2x2 mobile grid |
| `src/components/therapist/TherapistHeader.tsx` | Tighten layout, cleaner spacing |
| `src/pages/Therapist.tsx` | Add greeting bar, group tabs (primary + "More"), reduce spacing |
| `src/components/therapist/SubscriptionStatusBanner.tsx` | Slim down padding |

