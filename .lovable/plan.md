
The user is looking at their Google search result showing the old title "TheraLink: Stop Overthinking & Regain Emotional Control" — this comes from the old `theralinkapp.me` domain (which is a different deployment). The current `index.html` already has the new title correct. However, they want:

1. The `<meta name="description">` (and all related tags) updated from `"Built for therapists. Designed for clients."` to the longer new description
2. The `pageMeta.ts` landing description updated to match
3. The JSON-LD descriptions updated (and fix the missing comma bug on line 59)
4. Keywords updated to reflect the therapy-between-sessions positioning

**New description**: `A platform helping therapists support clients between sessions with emotional regulation tools, session insights, and structured engagement features designed to improve therapy outcomes.`

**Files to update:**

**`index.html`** — 5 places:
- Line 30: `<meta name="description">` → new description
- Line 42: `og:description` → new description  
- Line 49: `twitter:description` → new description
- Line 59: JSON-LD Organization `description` → new description (also fix missing comma after it)
- Line 71: JSON-LD WebApplication `description` → new description
- Line 32: Update `keywords` to better reflect the new positioning (therapists, between-session support, therapy outcomes, etc.)

**`src/config/pageMeta.ts`** — Line 4: Update `landing.description` to new description.

That's it. Two files, straightforward replacements.
