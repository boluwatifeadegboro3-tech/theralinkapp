

# Update Logo Asset and Reduce Landing Page Logo Size

## 1. Replace Logo Asset

Replace the current logo file with the new clean two-hearts image (no square background):

- Copy `user-uploads://WhatsApp_Image_2026-02-13_at_16.43.11.jpeg` to `src/assets/theralink-logo.png` (app logo)
- Copy the same file to `public/theralink-logo.png` (favicon)

The `mix-blend-multiply` CSS already on `TheralinkLogo.tsx` will handle hiding the white JPEG background.

## 2. Reduce Logo Size on Landing Page Hero

In `src/pages/Landing.tsx` (line 241), the hero section uses `size="xl"` which maps to `h-18`. Change it to `size="lg"` (which maps to `h-14`) so the logo is appropriately sized in the hero area rather than dominating the screen.

## Files Affected

- `src/assets/theralink-logo.png` -- replaced with new image
- `public/theralink-logo.png` -- replaced with new image
- `src/pages/Landing.tsx` -- change hero logo from `size="xl"` to `size="lg"`

