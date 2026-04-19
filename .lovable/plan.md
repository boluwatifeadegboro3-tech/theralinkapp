
The screenshot shows the link preview card (OG meta) displaying "TheraLink — The operating system for modern mental heal..." The user wants this to read "Theralink" (only first letter capitalized).

This is in SEO meta tags / OG tags, not the email. Need to find and update:
- `index.html` (title, og:title, twitter:title, meta description)
- Any SEO config files (`src/i18n/locales/*/common.json` `seo.landing.title` already says "TheraLink – The operating system...")
- Structured data JSON-LD organization name
- Possibly the OG image itself (shows "THERALINK" in all caps — that's a separate image asset)

## Plan

1. Update `index.html`: change all "TheraLink" → "Theralink" in `<title>`, `og:title`, `twitter:title`, description, and JSON-LD `name`/`legalName`.
2. Update `src/i18n/locales/*/common.json` `seo.landing.title` (and any other `seo.*.title`) to use "Theralink".
3. Search the codebase for remaining user-facing "TheraLink" strings and normalize to "Theralink" (skip code identifiers, types, comments).
4. Note: The OG preview image itself shows "THERALINK" in all caps inside the artwork. If the user wants the image text changed too, that requires regenerating the OG image asset. Confirm whether they want just the text/title fix or also the image regenerated.
5. Update memory: project name is **Theralink** (not TheraLink) — correct the existing memory entries.

### Files to modify
- `index.html`
- `src/i18n/locales/{en,fr,zh,...}/common.json` (seo.* keys)
- Any other files with user-facing "TheraLink" strings (after grep)
- `mem://project/mission-and-audience` and `mem://index.md` Core line
- Optional: regenerate `public/og-image.*` if user confirms

### Question for user
The OG preview **image** itself has "THERALINK" rendered in the artwork. Do you want me to also regenerate that image with "Theralink", or just fix the text title shown beside it?
