
## Current issues with the "I'm Spiraling" button

1. **Overlap / position clutter** — At `bottom-36` (9rem = 144px) it sits above the MobileBottomNav (64px) but can partially overlap TheraMoment toasts (`bottom-24`) and GetHelpButton (`bottom-24`). On the current 390×539 viewport this is visually crowded.

2. **Always-on pulse animation** — `animate-pulse-gentle` runs constantly at 3s intervals. On a calm dashboard this draws too much anxious attention. A wellness app should feel grounding, not alarming.

3. **Full label always visible** — "I'm Spiraling" is 12+ characters as a pill. On a mobile viewport the button is wide and sits over content. When users scroll down, it competes with other content.

4. **No scroll-aware collapse** — The button never hides or shrinks while scrolling, unlike MobileBottomNav which auto-hides on scroll down.

5. **Icon + text always both visible** — There's no compact mode; the button is the same size whether users are above or below the fold.

---

## Plan

### 1. Scroll-aware collapse in `EmergencyRegulationButton.tsx`
- Track scroll position (same pattern as MobileBottomNav)
- **Scrolling down** → collapse to icon-only pill (`px-3 py-3`, Heart icon only, screen-reader label remains)
- **Scrolling up / at top** → expand to full `Heart + "I'm Spiraling"` label with smooth width transition using `transition-all duration-300`
- Always stays visible — never hidden — because this is an emergency button

### 2. Replace constant pulse with idle-triggered pulse
- Remove `animate-pulse-gentle` from the default class
- Add it back only when the button is in expanded state AND has been idle for 8 seconds (via a `setTimeout` that resets on scroll)
- This means: when the user is actively scrolling, the button is calm. When the user pauses, it gently calls attention.

### 3. Tighten position to avoid overlap with other floating elements
- Change mobile position from `bottom-36` → `bottom-[5.5rem]` (88px — just above the 64px nav bar + a small gap)
- This frees up the space that TheraMoment toasts and future elements need
- Desktop: keep `md:bottom-6 md:right-6` (tightened from `md:bottom-24`)

### 4. Softer visual weight when collapsed
- Collapsed: `bg-primary/90` (slightly translucent), icon-only, no shadow-xl
- Expanded: `bg-primary`, full shadow-lg, text visible
- This makes the button feel embedded in the UI rather than alarming while still being immediately tappable

---

## Files to change

| File | Change |
|---|---|
| `src/components/emergency/EmergencyRegulationButton.tsx` | Scroll-aware collapse, idle pulse, new position, softer collapsed style |

One file only. No DB changes needed.
