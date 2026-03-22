
## Two Changes — Dashboard left-aligned on PC + Revert Landing Page

---

### Landing page revert

The landing page left-align changes need to be rolled back. Use the revert button in chat history — click the revert arrow on the message just before the landing page edits were applied.

---

### Dashboard: left-aligned on PC (md+ screens)

The image shows the dashboard content sitting centered in a narrow column on a wide laptop screen. The fix is to remove the `mx-auto` centering on desktop so content anchors to the left side.

**File:** `src/pages/Dashboard.tsx`

**Hero arch section** (line 281):
```tsx
// Before
<div className="w-full max-w-lg">

// After
<div className="w-full max-w-lg md:mx-0">
```

**Body container** (line 357):
```tsx
// Before
<div className="container mx-auto max-w-lg px-5">

// After
<div className="container max-w-lg md:ml-0 md:mr-auto px-5 md:pl-8">
```

The `md:ml-0` removes the auto left margin on desktop, pinning content to the left edge with a comfortable `pl-8` inset. On mobile, the layout stays centered with `px-5`.

The hero arch also needs `px-5 md:pl-8` to align with the body:
```tsx
// Before (line 278)
className="relative w-full bg-gradient-to-br ... pt-8 pb-6 px-5 ..."

// After
className="relative w-full bg-gradient-to-br ... pt-8 pb-6 px-5 md:pl-8 ..."
```

---

### Files changed

| File | Change |
|---|---|
| `src/pages/Dashboard.tsx` | Hero + body container left-aligned on md+ screens |
| Landing page | Use revert button in chat history (below the landing page edit message) |
