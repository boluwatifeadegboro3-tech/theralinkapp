# Restyle JourneyPill to match reference

Rework `src/components/dashboard/JourneyPill.tsx` only. No logic, routing, or hook changes — same visibility rules (hide after 7 days / dismissed / 5/5), same `useFirstDayChecklist` data, same nav targets.

## Visual changes

**Pill (collapsed)**
- Warm cream background `#f0ede6`, hairline border `#ddd8ce`, fully rounded, `~36px` tall, padding `8px 14px 8px 12px`.
- 28px circular forest-green badge (`#2d4a3e`) with a small white spiral/dot glyph (inline SVG).
- Label "Your first journey" in forest green, 12px medium.
- Count `{completed}/{total}` in muted `#8a8a7a`, 11px, left-margin 8px.
- Chevron-down that rotates 180° when expanded.
- Dismiss `×` as a separate 20px round button to the right (stopPropagation), muted gray.
- Subtle shadow only when expanded (`0 2px 16px rgba(0,0,0,0.08)`).

**Expanded panel (replaces bottom Sheet)**
- Inline panel anchored under the pill (absolute-positioned within a relative wrapper), `fadeSlideDown` 0.2s.
- Soft overlay behind it (`rgba(0,0,0,0.18)`, `backdrop-filter: blur(2px)`, z-40) that closes on click; panel z-50.
- Cream card, same border, radius `~20px`, padding `~20px`, max-width matches pill column.
- Header line: italic Cormorant-style serif quote — "Built around {journey.builtAround} — about 10 minutes total." Use existing `font-display` italic class (already serif in project) instead of importing Google Fonts.
- Step list (all 5 steps, completed + remaining — not just remaining):
  - 20px circle indicator. Done = filled forest green with white check. Pending = 1.5px border `#c8c3b8`, transparent, with step number in muted gray.
  - Title in 13px forest green/foreground; on pending steps a 12px muted description line beneath.
  - Next pending step (first `!done` where `i === completedCount`) gets a small forest-green arrow on the right and the row is clickable → `navigate(item.to)` and closes panel.
  - Completed and later-pending rows render but are not interactive (matches reference; keeps focus on the next action).
- Remove the progress bar and "X of Y complete / Built around …" meta row from current implementation — the count lives in the pill, the "built around" line is the serif header.

**Tokenisation**
- Hex values above come straight from the reference for fidelity, but route through Tailwind arbitrary classes (`bg-[#f0ede6]`) inline since these are one-off warm neutrals not yet in the design system. Forest green `#2d4a3e` is close to the existing `--primary` (152 45% 38%); use `bg-primary` / `text-primary` where it lines up to stay on-token, and arbitrary hex only for the cream surface and muted text.

## Out of scope
- `useFirstDayChecklist`, `useTodaysFocus`, dashboard composition, Sheet component usage elsewhere — untouched.
- No new routes, no copy changes to step titles/descriptions (those come from the hook).
