
## Fix: Left-align hero greeting and Daily Inspiration

### What the screenshot shows
The "Good evening" heading, subtitle, Daily Inspiration card, and check-in card are all visually centered in the hero arch rather than left-aligned. At 393px mobile, `mx-auto` on the inner container combined with centered flex/block defaults causes this.

### Root cause
Line 217 in `src/pages/Dashboard.tsx`:
```tsx
<div className="container mx-auto max-w-lg">
```
`mx-auto` is centering the inner container. On mobile where the viewport is ~393px and max-lg is 512px, there's no centering effect on the container itself — but nested elements (especially the `DailyQuote` Card which has `flex items-start`) are being affected by the outer arch's implicit centering.

The real issue is simpler: the arch div on line 212–214 has no `text-left` and the inner container wrapping is adding visual mid-screen weight. The fix is:
1. Add `text-left` to the outer arch div
2. Ensure the inner container wrapper is `w-full` not centering on mobile
3. The `DailyQuote` card stretches full-width already — just needs the container to stop centering

### Changes — `src/pages/Dashboard.tsx` only

**Line 212–215**: Add `text-left` to the outer arch div:
```tsx
<div
  className="relative w-full bg-primary/8 pt-8 pb-12 px-5 mb-0 text-left"
  style={{ borderRadius: '0 0 50% 50% / 0 0 40% 40%' }}
>
```

**Line 217**: Remove `mx-auto` from the inner container so it fills left-to-right on mobile:
```tsx
<div className="w-full max-w-lg">
```

**Line 227**: The greeting div already has `text-left` — keep it, but also add `w-full`:
```tsx
<div className="mt-1 mb-4 text-left w-full">
```

That's all. Three small class changes, one file, restores left-alignment throughout the hero.
