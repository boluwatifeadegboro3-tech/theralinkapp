## Remove tombstone shape behind Theralink logo in App Tour

**File**: `src/components/onboarding/AppTour.tsx`

**Change**: In the welcome step (when `current.useLogo` is true), render the logo without the `w-16 h-16 rounded-2xl bg-primary/10` container. Other steps with emojis keep the existing pill background.

**Implementation**: Replace the icon container block so it conditionally renders:
- If `useLogo`: render the logo directly at `w-20 h-20 mx-auto object-contain` (larger to fill the visual space).
- Else: keep the existing `w-16 h-16 rounded-2xl bg-primary/10` wrapper around the emoji.