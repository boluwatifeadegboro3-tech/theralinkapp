

## Goal
Close the 5 landing-page conversion gaps: lead capture, social proof, mobile visual, FAQ, and footer credibility. All additive, no rework of existing hero/sections.

## Findings
- "Get early access" CTAs currently route to `/auth` — no email captured before signup intent is lost.
- No `early_access_signups` table exists; profiles only get rows post-auth.
- Footer (`src/components/Footer.tsx`) already has Privacy, Terms, Contact, DPA, Safeguarding, Acceptable Use links — the user's "footer is bare" critique is partially out of date. Real gaps: no email contact line, no LinkedIn/X social link, no logo+tagline anchor.
- Mobile hero (< md) hides the floating UI cards — confirmed in code.
- No FAQ component exists on the landing page.
- Existing i18n: 15 languages, 100% key parity required.

## Scope

### 1. Email capture — primary fix
**New table** `early_access_signups`:
- `id uuid pk`, `email citext unique not null`, `role text check in ('therapist','client','other')`, `source text` (e.g. `landing_hero`, `landing_final_cta`), `locale text`, `user_agent text`, `created_at timestamptz default now()`, `notified boolean default false`.
- RLS: enable; policy `INSERT` allowed for `anon` + `authenticated` (public lead form); no `SELECT` for non-admins; admins (`has_role(auth.uid(),'admin')`) can `SELECT` all.
- Email validated client-side with zod (trim, lowercase, max 255, valid format).

**New component** `src/components/landing/EmailCaptureForm.tsx`:
- Inline horizontal form: `[email input] [Get early access →]`.
- Replaces the current `Get early access` button in **two places**: hero CTA row and final CTA section.
- On submit: insert row, show success state ("You're on the list — we'll be in touch."), fire welcome email via existing `send-transactional-email` queue (template `early_access_welcome`, scaffolded under Lovable Emails).
- Errors: duplicate email → friendly "You're already on the list."; network → retry inline.
- Honeypot field + 800ms min-time-to-submit to deter bots.

**Welcome email** — scaffold a transactional template `early_access_welcome` (subject: "You're on the Theralink early-access list 🌿"; body: short thanks, what to expect, link to `/become-therapist` for therapists). Sent only if Lovable email domain is `active` or `awaiting_dns` — otherwise the row is still saved and email queued.

### 2. Social proof strip
**New component** `src/components/landing/SocialProofStrip.tsx`, mounted directly under the hero:
- One-line counter: **"Join {N}+ therapists exploring Theralink"** — N pulled at build time from a single env-tunable constant in `src/config/landing.ts` (`EARLY_ACCESS_DISPLAY_COUNT`, default `25`). Avoids exposing a live count to anonymous visitors (privacy + sandbagging risk).
- Three short therapist quotes in a horizontal scroller (md+) / stacked (mobile). Quotes stored in `src/config/landing.ts` as a typed array `therapistQuotes: { quote, author, credential, locale }[]`. Two seed quotes provided as **placeholders explicitly labelled "Early tester"** — clearly marked so we don't fabricate testimonials. Real quotes drop in via the same array as they arrive.
- No avatars unless a real photo exists — initials chip + credential line (e.g. "Integrative therapist · UK").

### 3. Mobile hero visual
**New component** `src/components/landing/MobileHeroVisual.tsx`:
- A single, lightweight mock of the client check-in card (mood emoji row + "Today's reflection" line + small mood sparkline) rendered as static SVG/JSX — no real data.
- Shown only `< md` (the desktop floating cards already cover larger screens).
- Sits below the hero copy, above the CTA. Max height 280px, no animation beyond a 400ms fade-in to keep LCP unaffected.

### 4. FAQ section
**New component** `src/components/landing/LandingFAQ.tsx` using the existing shadcn `Accordion`:
- 6 questions, each answer ≤ 60 words:
  1. Is Theralink GDPR/UK-DPA compliant? (yes — link to `/privacy-policy`, AES-256, TLS 1.3, no AI training on therapy data)
  2. Is it HIPAA-aligned? (designed to HIPAA-aligned standards; not a covered-entity BAA — clarify honestly)
  3. How do I invite clients? (email invite from the therapist console, client signs up free)
  4. Is it really free for clients? (yes — therapist-pays model, link to `/become-therapist#pricing`)
  5. What happens to client data if I cancel? (clients keep their account; therapist loses dashboard access; data retention follows DPA)
  6. Is Theralink a crisis service? (no — clear safeguarding stance, link to `/get-help`)
- Mounted between the existing solution/benefits section and the final CTA.
- All copy added to `src/i18n/locales/en/landing.json` under `faq.{q1..q6}.{question, answer}`. Other 14 locales fall back to English (existing project pattern); follow-up translation pass out of scope.

### 5. Footer credibility additions
Edit `src/components/Footer.tsx`:
- Add a single contact line under reassurances: **"info@theralinkapp.me"** (mailto link, existing contact constant).
- Add two social icons (LinkedIn, X) to the right of the contact line — `lucide-react` icons, `aria-label`s, `rel="noopener noreferrer"`. URLs in `src/config/landing.ts` (`socialLinks`); empty string hides the icon (so we don't ship dead links if a profile doesn't exist yet).
- Anchor logo + one-line tagline ("The OS for modern mental healthcare") above the existing reassurances grid for stronger brand recall.
- No layout/copy changes to the existing link rows — they already cover Privacy, Terms, Contact, DPA, Safeguarding, Acceptable Use.

### Out of scope
- No redesign of hero, problem, solution, benefits, founder, or trust sections.
- No new tracking/analytics events (existing analytics already covers landing CTAs).
- No translation of new strings into the 14 non-English locales (English fallback per project convention).
- No live "real signup count" on the page — fixed display constant only.
- No A/B testing infrastructure.

## Files to change

**New**
- `supabase/migrations/<ts>_early_access_signups.sql` — table + RLS + admin select policy + citext extension if absent
- `src/config/landing.ts` — `EARLY_ACCESS_DISPLAY_COUNT`, `therapistQuotes`, `socialLinks`, `faqItems`
- `src/components/landing/EmailCaptureForm.tsx`
- `src/components/landing/SocialProofStrip.tsx`
- `src/components/landing/MobileHeroVisual.tsx`
- `src/components/landing/LandingFAQ.tsx`
- Transactional email template `early_access_welcome` (scaffolded via the standard tool, brand-styled, white body bg)

**Edited**
- `src/pages/Index.tsx` (or current landing entry) — swap two CTA buttons for `EmailCaptureForm`, mount `SocialProofStrip` under hero, `MobileHeroVisual` in mobile hero slot, `LandingFAQ` before final CTA
- `src/components/Footer.tsx` — logo+tagline anchor, contact line, social icons
- `src/i18n/locales/en/landing.json` — new keys: `emailCapture.{placeholder, button, success, duplicate, error}`, `socialProof.{counter, quotesHeading}`, `faq.heading`, `faq.q1..q6.{question, answer}`, `footer.tagline`
- `src/i18n/locales/en/common.json` (only if shared keys land there)

## Verification
- Submit valid email → row appears in `early_access_signups`; success state shows; welcome email enqueued (visible in `email_send_log` once Lovable Emails is configured; otherwise gracefully skipped).
- Submit duplicate → friendly "already on the list" message, no second insert (unique constraint).
- Submit obviously bad email → zod rejects client-side, no network call.
- Honeypot field filled by bot → silent success, no insert.
- Mobile (< md): hero visual renders, FAQ accordion opens/closes, no horizontal scroll, LCP unchanged ±5%.
- Desktop ≥ md: existing floating cards untouched, new social proof strip renders, footer shows logo + tagline + contact + social icons.
- RLS: anon user can `INSERT` only; cannot `SELECT` from `early_access_signups`. Admin can `SELECT` all.
- All 5 audited gaps now closeable in a re-audit pass.

