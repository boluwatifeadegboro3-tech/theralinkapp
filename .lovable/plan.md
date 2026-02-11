

# Update Google SEO Title and Meta Description

## What Changes

### 1. Landing Page SEO Title and Description
Update the text Google shows in search results. This requires changes in 3 places:

**`src/config/pageMeta.ts`** (line 2-5) -- controls the dynamic `<title>` tag when users visit the landing page:
- Title: "Calm Your Mind & Regulate Emotions" --> "Stop Overthinking & Regain Emotional Control"
- Description: update to new copy about overthinking, heartbreak, and mental overwhelm

**`index.html`** (lines 26-27, 38-39, 45-46, 56, 68) -- controls the default/fallback title and description that Google crawlers see on first load (before JavaScript runs). This is the most important for SEO:
- `<title>` tag (line 26)
- `<meta name="description">` (line 27)
- Open Graph title + description (lines 38-39)
- Twitter title + description (lines 45-46)
- Structured Data descriptions in both JSON-LD blocks (lines 56, 68)

**`usePageMeta.ts`** (line 12) -- the brand suffix uses "THERALINK" (all caps). Update to "TheraLink" (camelCase) to match the new branding style shown in search results.

### 2. Updated Copy

**Title (for Google):**
```
Stop Overthinking & Regain Emotional Control | TheraLink
```

**Meta Description (for Google snippet):**
```
TheraLink is a guided emotional regulation system designed for overthinking, heartbreak, and mental overwhelm. Step-by-step stabilization in minutes — not therapy, but structured control.
```

### Files Modified
- `index.html` -- default title, meta description, OG tags, Twitter tags, JSON-LD structured data
- `src/config/pageMeta.ts` -- landing page meta config
- `src/hooks/usePageMeta.ts` -- brand suffix casing (THERALINK --> TheraLink)

### About the Logo in Google Search
The logo IS showing in your Google results -- it is the small circular icon next to "theralinkapp.me" in your screenshot. Google uses the favicon for this. To make it more prominent, consider adding a larger dedicated favicon (512x512) but Google controls display size. The current setup is correct.

### About Visual Appeal
The site's visual design uses a calming sage-green palette, the Outfit/DM Sans font family, and a clean minimal layout -- all appropriate for a mental health platform. No visual changes are proposed here since you specifically asked about SEO copy changes, but if you'd like a visual refresh of any specific page, let me know.
