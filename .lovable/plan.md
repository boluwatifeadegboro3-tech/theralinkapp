

## Goal
Close the 3 unconfirmed audit items from the screenshot: OG tags, CTAs, and mobile responsiveness.

## Findings

### 1. OG Tags — broken in practice
`index.html` points `og:image` and `twitter:image` at `theralinkapp.lovable.app/og-image.png`, which 302-redirects to `theralinkapp.me/og-image.png`. iMessage, WhatsApp, Slack, and X do **not** follow redirects on `og:image`, so no preview card renders. The canonical apex serves the file directly with a 200.

### 2. CTAs — wired correctly in code
Verified in `Landing.tsx`:
- Therapist + client primary CTA → `/questionnaire` (route exists)
- Secondary CTA → `#how-it-works` anchor (rendered in `LandingSections`)
- Header "Sign in" → `/auth` (route exists)

The earlier `useAuth` crash *was* breaking these at runtime, but the layered AppShell shipped last round fixes that. No code change needed — only visual confirmation.

### 3. Mobile responsiveness — needs visual check
`Landing.tsx` and `LandingSections` use responsive Tailwind throughout (`text-3xl md:text-5xl lg:text-6xl`, `flex-col sm:flex-row`, `container mx-auto px-4`). No fixed widths or overflow risks visible in code. Confirm at 375 / 414 / 768 after deploy.

## Fix

### Phase 1 — OG/Twitter image to canonical domain (only code change)
In `index.html`:
- `og:image` → `https://theralinkapp.me/og-image.png`
- `twitter:image` → `https://theralinkapp.me/og-image.png`
- Add `og:locale`, `og:image:type`, `og:image:alt`, `twitter:image:alt` for completeness.

### Phase 2 — CTAs
No code change. Already correct.

### Phase 3 — Mobile responsiveness
No speculative change. Verify visually after deploy. Fix only if a real issue appears.

## Files to change
- `index.html` — 2 URL swaps + 4 new meta tags

## Verification
- Paste `https://theralinkapp.me` into https://www.opengraph.xyz and the X card validator → preview card renders with the image.
- Share link in iMessage/WhatsApp/Slack → tile appears.
- Mobile (375px): tap each landing CTA → lands on `/questionnaire` and `/auth`, no console errors, no horizontal scroll.

## Out of scope
- No design, copy, or routing changes
- No backend or RLS changes
- No further perf work

