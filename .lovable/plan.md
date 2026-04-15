

## Fix Three Landing Page Sections

### 1. Solution Cards — Fit properly on mobile (IMG_3801)
The `SolutionSection` grid uses `md:grid-cols-3` which stacks to single column on mobile. The cards have `p-7` padding and `gap-6`. On a 393px viewport, the cards may feel cramped or have inconsistent spacing.

**Changes in `SolutionSection` (lines 182-203):**
- Reduce card padding from `p-7` to `p-6` on mobile
- Tighten the gap between icon and title/description
- Ensure the card content flows cleanly within mobile width

### 2. How It Works — More vertical space (IMG_3802)
The steps currently use `space-y-12`. The numbered circles and text need more breathing room.

**Changes in `HowItWorksSection` (lines 212-235):**
- Increase step spacing from `space-y-12` to `space-y-16`
- Add more padding to the description text (`pt-2` instead of `pt-1`)

### 3. Hero — Restore visible dot pattern background (IMG_3803)
The dot pattern exists (lines 401-404) but at `opacity-[0.03]` it's nearly invisible. The screenshot shows it should be clearly visible.

**Changes in hero section (lines 401-404):**
- Increase dot pattern opacity from `opacity-[0.03]` to `opacity-[0.08]` or similar to make dots clearly visible like in the reference image

### File modified
- `src/pages/Landing.tsx`

