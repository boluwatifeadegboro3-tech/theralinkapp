
The meta tags in `index.html` are already correct — the title and description are updated. The issue is the **og-image itself** (`public/og-image.png`) still shows the old branding ("Stop Overthinking. Regain Emotional Control.").

The user wants a new og-image that:
- Matches the style of the uploaded reference (dark/purple background, large THERALINK wordmark, subtitle below)
- Shows the NEW subtitle: "Strengthen Therapy Between Sessions"

### Plan

**Generate a new og-image** using the AI image generation model that matches the reference image style:
- Dark background with a purple radial glow (matching the reference exactly)
- Large "THERALINK" text in white, serif/elegant font, centered
- Subtitle: "Strengthen Therapy Between Sessions" in smaller white text below
- Standard OG dimensions: 1200×630px

Then **replace `public/og-image.png`** with the newly generated image.

Also update `index.html` to point the og:image tags to the **Lovable published URL** (`https://theralinkapp.lovable.app/og-image.png`) instead of `https://theralinkapp.me/og-image.png`, since the published URL is what's being shared. This ensures platforms always pull the latest image from the live deployment.

### Files to change
- `public/og-image.png` — replaced with new branded image
- `index.html` — update `og:image` and `twitter:image` URLs to point to `https://theralinkapp.lovable.app/og-image.png`
