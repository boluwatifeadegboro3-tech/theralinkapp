
The user wants to update the page title and description everywhere it appears — in the browser tab, link previews (OG/Twitter cards), structured data (JSON-LD), and the `pageMeta` config — to:

- **Title**: `Theralink – Strengthen Therapy Between Sessions`
- **Description**: `Built for therapists. Designed for clients.`

### Files to update

**1. `index.html`** — Update all 7 places where the old title/description appear:
- Line 29: `<title>`
- Line 30: `<meta name="description">`
- Line 41: `og:title`
- Line 42: `og:description`
- Line 48: `twitter:title`
- Line 49: `twitter:description`
- Line 59: JSON-LD Organization `description`
- Line 71: JSON-LD WebApplication `description`

**2. `src/config/pageMeta.ts`** — Update `landing.title` and `landing.description` (line 3–4) to match.

That's it — two files, precise text replacements only.
