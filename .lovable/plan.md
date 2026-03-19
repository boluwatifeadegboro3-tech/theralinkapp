
## What the user wants

From the screenshot and message:
1. **Replace the Heart icon** with the Theralink logo (small, white/inverted version inline with the text)
2. **Remove the large padding/size** — the button in the screenshot looks oversized (`px-5 py-4`). Reduce to a more compact pill (`px-4 py-2.5`)

## Changes — single file only

**`src/components/emergency/EmergencyRegulationButton.tsx`**

- Remove `import { Heart } from 'lucide-react'`
- Add `import theralinkLogo from "@/assets/theralink-logo.webp"`
- Replace `<Heart className="h-5 w-5 shrink-0" />` with `<img src={theralinkLogo} alt="" className="h-5 w-auto shrink-0 brightness-0 invert" aria-hidden="true" />`  
  - `brightness-0 invert` makes the logo render white against the primary green background
- Change expanded padding from `px-5 py-4` → `px-4 py-2.5` to make the pill more compact
- Collapsed state stays `p-3` (icon-only pill — logo replaces heart there too)
