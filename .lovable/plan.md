

# Update Logo to Two-Hearts Design with Transparent Background

## Overview

Replace the current logo asset with the uploaded two-hearts image (transparent background) and use it as both the app logo and favicon.

## Changes

### 1. Replace logo assets
- Copy `user-uploads://WhatsApp_Image_2026-02-13_at_16.18.18.jpeg` to `src/assets/theralink-logo.png` and `public/theralink-logo.png`
- Since the uploaded image is a JPEG (white background), it will need the white background — but the image itself is clean line art on white, which will look good on the app's light surfaces. For dark mode, the `TheralinkLogo` component can be updated to invert or we can note this limitation.

### 2. Update favicon in `index.html`
- The favicon references already point to `/theralink-logo.png`, so replacing `public/theralink-logo.png` will automatically update the favicon
- No HTML changes needed since `public/favicon.ico` was already deleted in the previous edit

### 3. No component changes needed
- `TheralinkLogo.tsx` already imports from `@/assets/theralink-logo.png`
- All headers already use the `TheralinkLogo` component consistently

### Files affected
- `src/assets/theralink-logo.png` (replaced with new two-hearts image)
- `public/theralink-logo.png` (replaced with new two-hearts image for favicon)

