

# Refactor Logo Component for Transparent Background

## What Changed
The logo PNG now has a transparent background, so the CSS blend modes (`mix-blend-multiply` / `mix-blend-screen`) that were previously used to hide the white background are no longer needed and may cause visual artifacts (e.g., making the logo semi-transparent or blending oddly with colored backgrounds).

## Changes

### 1. Update `TheralinkLogo` component (`src/components/TheralinkLogo.tsx`)
- Remove `mix-blend-multiply` and `dark:mix-blend-screen` from the `<img>` className
- The logo will render cleanly on any background with its native transparency

### 2. Confirm default theme is light (already done)
- `src/App.tsx` already has `defaultTheme="light"` on the ThemeProvider -- no change needed

## Scope
- Only one file needs modification: `src/components/TheralinkLogo.tsx`
- All 24+ files that use `TheralinkLogo` will automatically benefit since they import the same component
- No wrapper elements with `bg-white`, shadows, or borders were found around logo usages anywhere in the app

