
## Replace AI Chat Avatar with Theralink Logo

### The issue
In `src/components/support/ChatMessage.tsx`, the AI (Thera) message avatar uses a `Sparkles` lucide icon. Every other place in the app that shows a "logo" already uses either the `TheralinkLogo` component or the raw `theralink-logo.webp` image. The chat avatar is the one outlier.

### Change — `src/components/ChatMessage.tsx`

Replace the `Sparkles` icon in the AI avatar with the Theralink logo image:

```tsx
// Before (line 49)
<Sparkles className="w-3 h-3 text-primary" />

// After
<img src={theralinkLogo} alt="Theralink" className="w-4 h-4 object-contain" />
```

Also add the logo import at the top:
```tsx
import theralinkLogo from '@/assets/theralink-logo.webp';
```

And remove `Sparkles` from the lucide import since it's no longer used.

### Files changed
| File | Change |
|---|---|
| `src/components/support/ChatMessage.tsx` | Swap `Sparkles` icon → Theralink logo image in AI avatar |
