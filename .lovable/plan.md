

## Replace Hero Tagline Badge with Logo Image

### What changes

**1. Hero tagline badge (lines 407-410)** — Replace the Sparkles icon + "THERALINK" text with the `TheralinkLogo` component inside the rounded pill badge. This matches the first screenshot (IMG_3804) showing the logo image inside the badge instead of text.

**2. Background dot pattern** — Already restored at `opacity-[0.08]` from the previous fix. No changes needed; it's visible as shown in IMG_3803-2.

### File to modify
| File | Lines | Change |
|------|-------|--------|
| `src/pages/Landing.tsx` | 407-410 | Replace `Sparkles` icon + text span with `<TheralinkLogo size="sm" />` + "THERALINK" text inside the pill badge |

### Technical detail
```tsx
// Current (lines 407-410):
<div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/8 border border-primary/15 mb-8">
  <Sparkles className="h-3.5 w-3.5 text-primary" />
  <span className="text-xs font-medium text-primary uppercase tracking-widest">Theralink</span>
</div>

// New:
<div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-background border border-border mb-8">
  <TheralinkLogo size="sm" />
  <span className="text-sm font-semibold text-primary uppercase tracking-widest">THERALINK</span>
</div>
```

The `Sparkles` icon import can be removed if unused elsewhere; otherwise it stays.

