

## Update Branding & Landing Page Copy

Two changes requested:

### 1. OG / Meta Title (the link preview card)
Change from "Theralink – Strengthen Therapy Between Sessions" to **"TheraLink – The operating system for modern therapy practices"** across:

- `index.html` — `<title>`, `og:title`, `twitter:title` (lines 29, 42, 49)
- `index.html` — `meta description`, `og:description`, `twitter:description` — update to match new positioning
- `src/config/pageMeta.ts` — landing title and description (line 3-4)

### 2. Landing Page Hero Text
Update `src/pages/Landing.tsx` (lines 303-311):

- **Headline**: "The operating system for modern mental healthcare"
- **Sub-headline** (the generic/default audience text): "Manage clients, reduce admin, support clients between sessions, and grow your practice — all in one platform."
- Keep audience-specific variants for therapist/client toggled text, but update them to align with the new positioning

Also update `src/i18n/locales/en/landing.json` hero section to match.

### Files

| File | Change |
|---|---|
| `index.html` | Update title, og:title, twitter:title, descriptions |
| `src/config/pageMeta.ts` | Update landing title + description |
| `src/pages/Landing.tsx` | Update hero headline + subheadline |
| `src/i18n/locales/en/landing.json` | Update hero.headline + hero.subheadline |

