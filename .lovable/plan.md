## Goal
Three small fixes to the dashboard chrome:

1. Remove the menu (hamburger) icon from the dashboard header.
2. Restrict the "I'm Spiraling" floating button to the dashboard only (remove from other pages).
3. Reposition the "I'm Spiraling" button so it never covers content. If a clean floating spot isn't viable on mobile, place it as a dedicated row inside the Between-Session Support area instead.

## Changes

### 1. `src/components/dashboard/DashboardHeader.tsx`
- Remove the entire `<DropdownMenu>…</DropdownMenu>` block (the trigger + all items).
- Remove the now-unused imports: `Menu`, `Settings`, `LogOut`, `UserPlus`, `DropdownMenu*`, and the `useTranslation` parts only used by the menu (keep `t` if still referenced elsewhere — it isn't, so drop it).
- Keep the initials avatar (links to `/profile`), Console pill, Admin pill, and `MessageNotificationBell`.
- Note: `onSignOut` becomes unused. Keep the prop for now (Dashboard still passes it) to avoid touching `Dashboard.tsx`'s sign-out wiring; sign-out remains accessible via the `/profile` page.

### 2. Restrict "I'm Spiraling" to the dashboard
Remove `<EmergencyRegulationButton />` (and the unused `import`) from:
- `src/pages/Tracks.tsx`
- `src/pages/Progress.tsx`
- `src/pages/TherapeuticTools.tsx`

Leave it mounted only in `src/pages/Dashboard.tsx`.

### 3. Reposition the "I'm Spiraling" button
The current `bottom-[8rem] left-4` placement on mobile sits directly on top of the "Add another reflection" card (visible in the screenshot). Fix by moving it **inline into the dashboard, immediately above the Between-Session Support grid**, instead of floating.

- `src/components/emergency/EmergencyRegulationButton.tsx`: add an optional `variant?: 'floating' | 'inline'` prop (default `'floating'` to preserve any other usage). When `variant === 'inline'`, render a full-width pill button (no `fixed` positioning, no scroll-collapse logic, no idle pulse) styled to match the dashboard's dark-ink CTA: rounded-full, `bg-primary text-primary-foreground`, padded `py-3`, with the Theralink mark + label "I'm Spiraling".
- `src/pages/Dashboard.tsx`: remove the floating `<EmergencyRegulationButton />` mount and instead render `<EmergencyRegulationButton variant="inline" />` inside the body stack, placed **just above** `<BetweenSessionGrid />` with a small section eyebrow ("If you need support right now").
- This guarantees it never overlaps the daily quote, reflection card, or the mobile bottom nav, and keeps the spiral modal trigger one tap away on the page where users land.

## Acceptance
- Dashboard header on mobile (393×587) shows: logo · bell · (admin/console pills if applicable) · initials avatar. No hamburger.
- `/tracks`, `/progress`, `/tools` no longer render the floating "I'm Spiraling" button.
- On `/dashboard`, "I'm Spiraling" appears as a clear inline CTA above the Between-Session Support grid; tapping it opens the existing `SpiralSessionModal`. Nothing floats over the reflection card or daily quote.
- Sign-out still reachable via `/profile`.
