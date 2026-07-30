## 1. Therapist landing page copy

All changes are copy/layout only inside `src/components/landing/editorial/*` — no functional or data changes. Client-side (wellbeing) view stays as is.

**Hero (`EditorialHero.tsx`, therapist tab only)**
- Headline: "Support clients between sessions. Be discovered by people seeking therapy. Reduce admin." Rendered as one headline with the middle clause emphasised in sage italic, sized down slightly (it is longer than the current one) so it still fits on mobile without wrapping awkwardly.
- Supporting text (two short paragraphs, exactly the user's wording).
- Primary CTA label: "Create Your Therapist Account →".

**Why Therapists Choose Theralink (`FeaturesGrid.tsx`)**
- Section heading + intro line: "Theralink is built to help therapists deliver better care while making practice management simpler."
- Replace the 6 existing cards with the 5 stated benefits (between-session support, pre-session insight, less admin, client engagement, discoverability). Keep the existing card grid styling.

**Continue Supporting Your Existing Clients** (replaces `ProblemSection` content)
- Heading, the two paragraphs given, and a compact 5-item benefits list (reflections/journaling, AI-supported care, session prep, less admin, more informed sessions). Rendered as a tight list, not cards, to avoid crowding.

**Be Discovered by People Seeking Therapy** (new section, placed after the above)
- Intro paragraph plus the four "you remain in control" items (countries, online/in-person/hybrid, availability, fees) and the closing bridge line.

**How It Works (`HowItWorksDual.tsx`, therapist side)**
- Replace with the 5 numbered steps verbatim; keep existing numbered layout.

**Available Internationally**
- Short two-line band (reuse the existing quote/band styling) with the international copy.

**Final CTA (`FinalCtaDark.tsx`)**
- Heading "Join Therapists Delivering More Connected Care", the two-sentence body, button "Create Your Therapist Account".

**De-clutter**
- Remove `TestimonialsGrid` and the extra quote band from the therapist flow so the page reads: Hero → Why Therapists Choose → Existing Clients → Be Discovered → How It Works → Available Internationally → FAQ → Final CTA.

## 2. Circled hero area (audience toggle)

In `EditorialHero.tsx`, the "Choose the experience that's right for you." line + toggle currently leave dead space on desktop and a cramped pill on mobile. Make the toggle a full-width segmented control (`w-full` on mobile, and stretched to the hero text column width on desktop) with equal 50/50 halves, taller touch targets, and slightly reduced gap to the headline so the block fills the space cleanly.

## 3. Theralink loading screen

Target look = the second uploaded image: serif "Theralink" wordmark with a single drawn green underline on cream. No dots, no shimmer bar, no flashing.

- `index.html` boot loader: remove the three bouncing dots; keep wordmark + underline, and make the underline a slow, subtle draw/pulse so it reads as loading without blinking.
- `src/components/SplashScreen.tsx`: rewrite to render exactly the same wordmark + underline treatment (same serif, size, colours, animation timing). Remove the shimmer sliver and the 120 ms fade-in gate that causes the visible flash; instead render immediately at full opacity so the handoff from the HTML loader is seamless.
- Audit full-page loading states that currently use a spinner (`animate-spin` used as a whole-screen fallback, e.g. route gates and auth/redirect screens) and switch those to `SplashScreen` so loading looks identical everywhere. Inline/button spinners stay unchanged.

## Technical notes

Files touched: `index.html`, `src/components/SplashScreen.tsx`, `src/pages/Landing.tsx` (section ordering), and the editorial landing components (`EditorialHero`, `FeaturesGrid`, `ProblemSection`, `HowItWorksDual`, `FinalCtaDark`, plus one new section component for discoverability/international). Copy is hardcoded English in these components, matching the current pattern. Verification: Playwright screenshots of the therapist tab at mobile and desktop widths, plus a reload check that the loader does not flash.
