
## Visual Refresh — Colours, Bold Headers & Nickname Personalisation

### What the screenshot shows vs. what needs to change

The screenshot shows:
- "THERALINK" header in plain black — needs to be **primary (sage) colour**
- "Good evening, Sam" — greeting is personalised ✅ (working)  
- The dashboard is very muted/grey — needs colour accent restored to section headers, tiles, and motivation card
- All section headers (h2 labels like "Between-session support", "Today's focus", "Today's motivation") need to be **bold and in primary colour**
- Greeting personalisation should strictly use `profile.nickname` only — not fall back to full_name or email

---

### Change 1 — THERALINK wordmark in primary colour

**File:** `src/components/dashboard/DashboardHeader.tsx` line 35

Change:
```tsx
<span className="text-sm font-bold text-foreground tracking-wide">THERALINK</span>
```
To:
```tsx
<span className="text-sm font-bold text-primary tracking-widest">THERALINK</span>
```

---

### Change 2 — Greeting uses nickname only

**File:** `src/pages/Dashboard.tsx` line 246-248

Change the `displayName` fallback chain so it only uses `profile.nickname`:
```tsx
const displayName = profile?.nickname || null;
```
If nickname is null → greeting is just "Good morning" (no name shown). The nickname is set during onboarding, so users with an account should always have one. This avoids showing raw email fragments.

---

### Change 3 — Dashboard section headers bold + primary colour

**File:** `src/pages/Dashboard.tsx`

Four labels to update:

1. "Today's focus" label (line 311):
```tsx
<p className="text-[10px] font-semibold text-primary uppercase tracking-widest mb-1.5">
```
→ already primary? Check — `text-muted-foreground`, change to `text-primary`

2. "Today's motivation" label (line 362):
```tsx
// already `text-primary` ✅ — leave as is
```

3. "Between-session support" heading (line 375):
```tsx
<h2 className="text-sm font-bold text-primary uppercase tracking-wide mb-3">
```
Change `font-semibold text-foreground` → `font-bold text-primary`

4. Recommended next step card — the 💡 icon background:
Change `bg-primary/10` → `bg-primary/15` for slightly richer colour

---

### Change 4 — Tile icon backgrounds — restore colour

**File:** `src/pages/Dashboard.tsx` lines 386-388

The tile icon divs use `bg-primary/10`. To restore visible colour:
```tsx
<div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center text-primary group-hover:bg-primary/25 transition-colors">
```

Also give each tile a slightly more visible border:
```tsx
hover:border-primary/50 hover:bg-primary/8
```

---

### Change 5 — Hero arch — richer gradient

**File:** `src/pages/Dashboard.tsx` line 278-280

Update the hero arch background to be more visibly coloured:
```tsx
className="relative w-full bg-gradient-to-br from-primary/25 via-primary/15 to-accent/20 pt-8 pb-6 px-5 mb-0 text-left"
```
This brings the sage green back into the hero visually without being overwhelming.

---

### Change 6 — Progress Insights page headers bold + primary

**File:** `src/pages/Progress.tsx`

The page title in the sticky header (line 157):
```tsx
<h1 className="text-base font-bold text-primary">Progress Insights</h1>
```

The `Section` component `h2` (line 56):
```tsx
<h2 className="text-sm font-bold text-primary uppercase tracking-wide">{title}</h2>
```

---

### Change 7 — Settings page header bold + primary

**File:** `src/pages/Profile.tsx` line 267:
```tsx
<h1 className="text-2xl font-bold text-primary mb-1">Settings</h1>
```

---

### Summary of files changed

| File | Change |
|---|---|
| `src/components/dashboard/DashboardHeader.tsx` | THERALINK wordmark → `text-primary` |
| `src/pages/Dashboard.tsx` | Nickname-only greeting, section h2 → bold+primary, hero gradient richer, tile icon colours |
| `src/pages/Progress.tsx` | Page title + Section h2 → bold+primary |
| `src/pages/Profile.tsx` | Settings h1 → bold+primary |

These 4 files cover all visible headers in the main user journey. The changes are surgical — only colour and font-weight tokens, no layout changes.
