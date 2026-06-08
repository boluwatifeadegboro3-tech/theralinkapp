## Changes

1. **Remove "Recent check-ins" card from dashboard**
   - `src/pages/Dashboard.tsx`: remove the `<RecentCheckinsMiniCard ... />` usage (line 163) and the import (line 21).

2. **Remove the duplicate Journal tile from the dashboard's Between-Session grid** (it routes to `/journal`, identical to the new "Reflections" footer tab)
   - `src/components/dashboard/BetweenSessionGrid.tsx`: drop the Journal item (label "Journal", description "Reflect & view past entries") from the tiles array so the grid no longer duplicates the bottom-nav Reflections entry.

No other files affected. Journal stays accessible via the bottom-nav **Reflections** tab.