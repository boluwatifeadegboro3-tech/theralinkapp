## Plan: Default to client view + simplify free messaging

### Changes
1. **Landing.tsx** — Change default `audience` state from `'therapist'` to `'client'` so the landing page loads in the client view first.
2. **EditorialHero.tsx** — Update the hero trust line from `Free for clients · No credit card · UK-based` to `It's free · No credit card · UK-based`.
3. **FinalCtaClient.tsx** — Update the footer trust line from `Free for clients` to `It's free`.

### Files modified
- `src/pages/Landing.tsx`
- `src/components/landing/editorial/EditorialHero.tsx`
- `src/components/landing/editorial/client/FinalCtaClient.tsx`