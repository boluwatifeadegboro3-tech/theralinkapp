## Fix mobile dashboard clipping / blank cream space

The screenshot shows the "Today's Focus" card ending at "Stretch for two minutes" with a large empty cream area filling the rest of the viewport before the bottom nav — the sections that should follow (`SavedPathCard`, `MyTherapistCard`, crisis inline, `RightNowSection`, `TheraOpenerCard`, `TheraProactiveNudge`, `TheralinkNoticeCard`, `BetweenSessionGrid`, daily reflection) aren't visible where they should be.

### Investigation first

Before changing layout, confirm the root cause on the live preview:
- Run Playwright at 393x596 against `/dashboard`, log which child sections of the main container are actually mounted and their bounding rects, and screenshot the region below `YourPathTodayCard`.
- Check console for silent errors from `SavedPathCard`, `MyTherapistCard`, `RightNowSection`, `TheraOpenerCard`, `TheraProactiveNudge`, `TheralinkNoticeCard`, `BetweenSessionGrid` (any thrown render would be swallowed by `PageErrorBoundary` and leave blank space).
- Verify document scroll height vs viewport — is the blank area real dead space, or just unscrolled content below the fold?

### Fix (scope depends on what the probe shows)

Case A — sections are crashing/returning null:
- Identify the failing component(s) from console logs, patch the guard (usually a hook returning `undefined` on first render or an unhandled missing profile field), and add a lightweight fallback so a single broken tile can't collapse the whole stack.

Case B — sections render but are pushed below the fold with dead space between:
- Trim the redundant bottom padding stack on mobile (`AppScrollContainer` already applies `pb-[var(--bottom-nav-height)]`, and the inner wrapper adds `pb-8` — combined they can create ~120px of empty cream at the tail). Keep the safe-area padding, drop the double gap.
- Ensure `AnimatePresence mode="wait"` inside `YourPathTodayCard` isn't leaving a stale exit-animating child that reserves height while the next sibling mounts.

Case C — the ul of action slots is being clipped inside the card:
- Remove any inherited `overflow-hidden`/fixed height from the card wrapper and let the `<ul>` size to content.

### Verification

- Re-run Playwright at 393x596, scroll from top to bottom, capture screenshots at each viewport, and confirm every dashboard section renders in order with no >32px cream gap between siblings and no clipped action rows.
- Check the same at 768x1024 (tablet) and 1280x800 (desktop) to make sure the fix doesn't regress the `DesktopShell` layout.

### Technical notes

Files likely touched: `src/components/layout/AppScrollContainer.tsx` (padding), `src/pages/Dashboard.tsx` (inner wrapper `pb-8`), `src/components/dashboard/YourPathTodayCard.tsx` (only if AnimatePresence/overflow is implicated), and whichever child component the probe fingers as crashing.
