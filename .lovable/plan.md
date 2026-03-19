
## Dashboard Hero — Left-align greeting + add daily motivation

### What to change

`src/pages/Dashboard.tsx` only.

**Two targeted edits inside the hero arch section:**

1. **Left-align the greeting** — the `<div className="mt-1 mb-6">` block is already left-aligned by default, but the text looks centered because the container has no explicit `text-left`. Confirm it renders flush-left with `text-left` class and remove any centering.

2. **Insert daily motivation after the subtitle** — import `DailyQuote` and render it between the subtitle line and the primary action card. Strip it of its Card wrapper chrome (the label "Daily Inspiration" + Sparkles icon feels noisy here) by passing it inline, OR just drop the `<DailyQuote />` component as-is directly below `<p>{getSubtitle()}</p>` and let it sit before the check-in card.

### Exact structure inside the hero arch after the change:

```
Good evening, Sam          ← text-left, bold
Consistency builds...      ← text-left, muted subtitle

[Daily motivation quote]   ← DailyQuote component, no top card chrome needed

[Today's check-in card]    ← primary action (unchanged)
```

### Files to change
- `src/pages/Dashboard.tsx` — add `text-left` to greeting div, import `DailyQuote`, render it between subtitle and the primary card (lines ~226–234)
