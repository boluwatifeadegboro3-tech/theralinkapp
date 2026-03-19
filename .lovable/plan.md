
The screenshot shows the collapsed (icon-only circle) state. The logo at `h-6` (24px) is tiny inside the `p-3` circle (~48px). The user wants it large enough to fill the button.

**Single change — line 49 of `EmergencyRegulationButton.tsx`:**

- In the collapsed state the button is `p-3` = 12px padding on all sides, making the total circle roughly 48px. The logo needs to be ~28-32px tall to properly fill it.
- Change the logo class to use different sizes based on state:
  - Collapsed: `h-8` (32px) — fills the circle
  - Expanded: `h-6` (24px) — stays proportional next to the text

I'll make the img size conditional on `isCollapsed`:
- `isCollapsed ? 'h-8' : 'h-6'`

Also reduce collapsed padding from `p-3` to `p-2` to let the bigger logo breathe naturally inside the circle rather than creating an oversized button.

Files: `src/components/emergency/EmergencyRegulationButton.tsx` only.
