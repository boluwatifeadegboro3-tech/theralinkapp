## Goal
Replace the long title currently used in the browser tab, Google result, and social previews with:

**`Theralink - the operating system for modern therapy`**

## Files to update

**1. `index.html`** — replace the long string in all of these tags:
- `<title>` (line 33)
- `og:image:alt`, `og:title`, `og:description` (lines 48–50)
- `twitter:image:alt`, `twitter:title`, `twitter:description` (lines 56–58)
- Organization JSON-LD `description` (line 68)
- WebApplication JSON-LD `description` (line 80)

**2. All 15 locale files** — `src/i18n/locales/{ar,de,en,es,fr,hi,id,it,ja,ko,nl,pt,ru,tr,zh}/common.json`, key `seo.landing.title`. Apply the new English string to all locales (matching the existing approach where every locale currently uses the English title).

## Notes
- Leaving `seo.landing.description` untouched — that's the longer descriptive sentence used as the meta description, separate from the title.
- Using a hyphen `-` as written in your message (not an em-dash).
