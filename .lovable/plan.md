

# Fix TheraLink Logo Consistency and Branding

## Problems Identified

1. **White square background on logo**: The current `theralink-logo.png` (both in `src/assets/` and `public/`) has a white square background visible on dark backgrounds -- needs a transparent PNG version
2. **Favicon still shows Lovable's logo**: `public/favicon.ico` is Lovable's default favicon, not TheraLink's
3. **TracksHeader uses wrong icon**: `TracksHeader.tsx` uses a `Heart` Lucide icon instead of the `TheralinkLogo` component
4. **Inconsistent brand text**: Some headers say "TheraLink", others say "THERALINK"

## What You Need to Provide

**A transparent PNG version of the two-hearts logo** (no white square background). Ideally:
- At least 512x512px for quality
- PNG format with transparent background
- Just the two hearts, no border or box

If you can upload this image, I can then proceed with all the changes below.

## Technical Changes

### 1. Replace logo assets
- Copy the new transparent logo to `src/assets/theralink-logo.png` and `public/theralink-logo.png`
- Delete `public/favicon.ico` (the old Lovable favicon)
- The favicon references in `index.html` already point to `/theralink-logo.png`, so once the file is replaced the favicon will update

### 2. Fix `TracksHeader.tsx`
- Replace the `Heart` Lucide icon with the `TheralinkLogo` component (matching all other headers)

### 3. Standardize brand text to "THERALINK" everywhere
- `TracksHeader.tsx`: "TheraLink" to "THERALINK"
- `CirclesHeader.tsx`: "TheraLink" to "THERALINK"
- `TherapistHeader.tsx`: "TheraLink" to "THERALINK"
- `ModeratorHeader.tsx`: "TheraLink" to "THERALINK"
- `AdminHeader.tsx`: "TheraLink" to "THERALINK"

### 4. Update `TheralinkLogo` component
- Increase default sizes slightly for bolder appearance
- Remove `imageRendering: crisp-edges` which can cause jagged edges on modern displays

### 5. Update test
- `TracksHeader.test.tsx`: Update assertion from looking for "Dashboard" text to match current implementation

### Files affected
- `src/assets/theralink-logo.png` (replaced with transparent version)
- `public/theralink-logo.png` (replaced with transparent version)
- `public/favicon.ico` (deleted)
- `src/components/TheralinkLogo.tsx` (size adjustments)
- `src/components/tracks/TracksHeader.tsx` (use TheralinkLogo, fix brand text)
- `src/components/circles/CirclesHeader.tsx` (fix brand text)
- `src/components/therapist/TherapistHeader.tsx` (fix brand text)
- `src/components/moderator/ModeratorHeader.tsx` (fix brand text)
- `src/components/admin/AdminHeader.tsx` (fix brand text)
- `src/components/tracks/__tests__/TracksHeader.test.tsx` (update assertions)

