
# Fix: Show "TheraLink" Brand Text in Dashboard Header

## Problem
The "TheraLink" text in the dashboard header has the CSS class `hidden sm:inline`, which hides it on screens smaller than 640px. It should always be visible.

## Fix
In `src/components/dashboard/DashboardHeader.tsx` (line 37), remove the `hidden sm:inline` class so the text always displays next to the logo.

**Before:**
```html
<span className="text-base font-bold text-foreground hidden sm:inline">TheraLink</span>
```

**After:**
```html
<span className="text-base font-bold text-foreground">TheraLink</span>
```

## Files Modified
- `src/components/dashboard/DashboardHeader.tsx` -- remove `hidden sm:inline` from the brand text span
