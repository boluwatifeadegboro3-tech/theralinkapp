
## Two changes: Journal routing fix + Hero visual polish

### What the screenshot shows
The hero currently has:
- Large bold greeting (good)
- Subtitle + streak line (good)
- `DailyQuote` card — but it has a coloured gradient Card background with emoji circle, icon label, quote marks, and border — feels heavy and nested, not like it belongs to the clean hero
- Large gap / dead space between the quote and "YOUR PROGRESS"
- The check-in card (not shown since already checked in) would sit below

The image shows that after checking in, the hero looks cluttered and the DailyQuote card feels like a separate widget rather than part of the breathing space of the hero.

### Change 1 — Journal tile routing (already done in SUPPORT_TILES, but the `to` is `/journal` — need to verify it stayed correct)

Looking at line 63: `to: '/journal'` — this is already correct. The journal tile already routes to `/journal`. No change needed here.

### Change 2 — Hero visual redesign (the main request)

**Current DailyQuote** is a `Card` with gradient background, emoji circle, sparkles icon, "DAILY INSPIRATION" label, quote marks icon — too much chrome for a hero section.

**Goal:** Clean, modern, minimal hero that feels like one cohesive unit:

```
Good morning, Sam
Consistency builds emotional stability.
🔥 2-day streak — well done

" This feeling will pass. The fear is real but the danger is not. "
   [category emoji]   ← tiny, subtle

[Check-in card — only if not checked in]
```

**Approach:** Replace the `<DailyQuote />` component (which renders a full Card) with an inline stripped-down quote display directly in the hero. The quote is rendered as a simple italic blockquote with a thin left border accent — no Card wrapper, no gradient, no icon badges. Just the text, breathing.

### Files to change

**`src/pages/Dashboard.tsx`** — replace the `<DailyQuote />` block with an inline minimal quote render. Import `getPersonalizedQuote` and `CATEGORY_ICONS` data directly (or pass from the hook already used), and render inline:

```tsx
{/* Quote — minimal inline style */}
<div className="my-5 pl-4 border-l-2 border-primary/30">
  <p className="text-sm text-foreground/80 italic leading-relaxed">{quote.text}</p>
  <span className="text-xs text-muted-foreground mt-1 block">{emoji}</span>
</div>
```

This removes the Card chrome entirely, keeping the quote as a typographic element within the hero arch — clean and modern.

**`src/components/dashboard/DailyQuote.tsx`** — keep the component unchanged (used elsewhere potentially), but the Dashboard will render its own inline version.

### Summary of changes
1. `src/pages/Dashboard.tsx`:
   - Add import for `getPersonalizedQuote` from `@/data/quotes`  
   - Add a `useMemo` to get `{ quote, category }` using profile goals
   - Replace `<div className="mb-4"><DailyQuote /></div>` with a clean inline quote block (left border accent, italic text, small emoji, no card/background)
   - Remove the `DailyQuote` import if no longer needed
   - Keep journal tile at `/journal` (already correct)

2. No other files need changing.

### Visual result
The hero becomes one cohesive breathing section:
- Greeting (bold, large)
- Subtitle (muted, small)
- Streak line (if applicable)
- Quote (italic, left-bordered, part of the text flow — not a card widget)
- Check-in card (only if not checked in — sits naturally at the bottom)

The "YOUR PROGRESS" section starts cleanly below the arch with no visual competition.
