

# Replace Logo with Bold SVG Two-Hearts Icon

## Problem
The current logo file is a JPEG (which cannot have transparency). Even though it was renamed to `.png`, the file format doesn't support a transparent background, so a visible box always appears behind the hearts.

## Solution
Replace the `<img>` tag in `TheralinkLogo.tsx` with an inline SVG of two overlapping hearts. This gives:
- True transparency (no background at all)
- Bold, crisp rendering at any size
- No dependency on an external image file

## Changes

### 1. Rewrite `src/components/TheralinkLogo.tsx`
- Remove the PNG import
- Replace the `<img>` with an inline SVG containing two overlapping heart shapes
- Use the app's primary/brand color (teal/green from the theme) with `fill="currentColor"` so it inherits the text color, or use explicit brand colors
- Apply `stroke-width` or thicker paths to make the hearts appear **bold**
- Keep the same size prop API (`sm`, `md`, `lg`, `xl`, `2xl`) so nothing breaks elsewhere

### 2. No other files need changes
All 24+ files that import `TheralinkLogo` will automatically get the new SVG version since the component API stays the same.

## Technical Details

```tsx
// TheralinkLogo.tsx - new approach
export function TheralinkLogo({ size = "md", className = "" }) {
  const sizeClasses = { sm: "h-8 w-8", md: "h-12 w-12", lg: "h-14 w-14", xl: "h-18 w-18", "2xl": "h-24 w-24" };

  return (
    <svg viewBox="0 0 100 100" className={`${sizeClasses[size]} ${className}`}>
      {/* Two overlapping bold heart shapes in brand teal color */}
      <path d="..." fill="#5E9E8F" strokeWidth="2" />
      <path d="..." fill="#7AB8A8" strokeWidth="2" />
    </svg>
  );
}
```

The hearts will use two shades of the brand teal to create the overlapping two-hearts look matching the original design, rendered boldly with no background.
