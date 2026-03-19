
## What's happening

There are two separate issues:

**1. The Google search result showing old content** — "TheraLink: Stop Overthinking & Regain Emotional Control" is **Google's cached version** of a previous site build. The `index.html` already has the correct title and description. Google simply hasn't re-crawled the page yet. There is no code fix that will instantly update a cached Google result — only Google decides when to re-crawl. However, we can make three improvements that signal to Google it should re-index:
- Update the sitemap `lastmod` dates and point it to `theralinkapp.me` (the canonical domain) instead of `theralinkapp.lovable.app`
- Update `robots.txt` to point to the canonical domain sitemap
- Add a `<meta name="revisit-after" content="7 days" />` hint in `index.html`

**2. "TheraLink" → "Theralink" spelling** — The camelCase version appears in several visible UI locations that need fixing.

---

## Files to change

### `public/sitemap.xml`
- Update all URLs from `theralinkapp.lovable.app` → `theralinkapp.me` (canonical domain)
- Update all `lastmod` dates to today (`2026-03-19`) so Google sees the content as freshly updated

### `public/robots.txt`
- Update the `Sitemap:` line to point to `https://theralinkapp.me/sitemap.xml`

### `index.html`
- Add `<meta name="revisit-after" content="7 days" />` to nudge crawlers
- Update the structured data `Organization` and `WebApplication` `name` fields from `"THERALINK"` to `"Theralink"` for consistency

### `src/pages/TherapistProfilePage.tsx` (line 148)
- `TheraLink` → `Theralink` in the nav header span

### `src/pages/EnterpriseSetup.tsx` (line 561)
- `Contact TheraLink Team` → `Contact Theralink Team`

### `src/components/therapist/InviteClientDialog.tsx` (line 49)
- `They must have a TheraLink account.` → `They must have a Theralink account.`

### `src/pages/Terms.tsx`
- Replace all instances of `TheraLink` → `Theralink` throughout the legal text content

### `src/pages/PrivacyPolicy.tsx`
- Replace all instances of `TheraLink` → `Theralink` throughout the privacy policy text

---

## Note for the user

The Google search result will still show the old cached version for a few days to a few weeks — that is controlled entirely by Google's crawl schedule and cannot be forced to update instantly from the codebase. The sitemap date update and canonical domain fix give Google the strongest signal to re-crawl soon. If you have Google Search Console access for `theralinkapp.me`, manually requesting a re-index there is the fastest way to get Google to pick up the correct title.
