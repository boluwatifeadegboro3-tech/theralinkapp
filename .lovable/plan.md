## Problem

On iPad portrait (~820px wide), the hero headline and body text overlap the floating "Today · 4 sessions" preview card, making the text unreadable.

Root cause: in `src/components/landing/editorial/HeroPreviewCards.tsx`, the floating card uses the `md:` breakpoint (≥768px), but the text column is `max-w-[620px]` and the card is `w-[360px]` pinned to `right-12`. There isn't enough horizontal room until ~1024px.

## Fix

In `src/components/landing/editorial/HeroPreviewCards.tsx`, change the breakpoint from `md` to `lg` for both variants:

- Floating: `hidden md:block ...` → `hidden lg:block ...`
- Stacked: `md:hidden ...` → `lg:hidden ...`

Result:
- Phones (<1024px) and iPads (820–1024px): stacked card renders below the hero text — no overlap.
- Desktop (≥1024px): floating card appears beside the text as designed.

No other files need changes. Pure presentational fix, no logic.
