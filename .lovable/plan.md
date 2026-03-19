
## Two focused changes to `src/pages/Dashboard.tsx`

### Change 1 — Therapeutic tools: inline modal instead of redirect

The "Therapeutic tools" tile currently sends users to `/progress`. Instead, clicking it should open the `AllToolsHub` directly on the dashboard in a bottom sheet / full-screen overlay — no page navigation needed.

**Implementation:**
- Add a `toolsOpen` boolean state
- When the "Therapeutic tools" tile is clicked, set `toolsOpen = true` instead of navigating
- Render a `Dialog` (shadcn full-screen on mobile) containing `<AllToolsHub />` with a close button
- The tile `to` prop gets replaced with an `onClick` handler (convert from `<Link>` to a `<button>` for this tile only)

The `AllToolsHub` component already handles its own internal navigation (category → tool → back), so it works perfectly inside a modal.

### Change 2 — Remove "Check-in complete" card state

When `todayCheckedIn === true`, the primary action card currently shows a full row with icon + "Check-in complete" + "Review" button. The user doesn't want this — it's unnecessary noise when the check-in is done.

**Replace with:** a small inline streak badge beneath the greeting (no card), so the hero simply shows the greeting, subtitle, quote, and only the check-in card when the user *hasn't* checked in yet. When already checked in, the card disappears and a subtle streak line sits under the subtitle instead.

```
Good evening, Sam
Consistency builds emotional stability.
🔥 4-day streak          ← subtle, no card

[DailyQuote]

[Check-in card only visible if NOT checked in today]
```

### Files changed
- `src/pages/Dashboard.tsx` only

### Exact structure after changes

**Hero when NOT checked in:**
```
Greeting + subtitle
🔥 streak badge (if streak > 0)
DailyQuote
[Today's check-in card → Start button]
```

**Hero when already checked in:**
```
Greeting + subtitle  
🔥 4-day streak — well done  ← one small line, no card
DailyQuote
(no card)
```

**Therapeutic tools tile:** becomes a button that opens `AllToolsHub` in a `Dialog` sheet, no redirect.
