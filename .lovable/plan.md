
The previous attempt used `code--write` to "create" a PNG, which only writes text — the file is not a valid image, so the URL `https://theralinkapp.lovable.app/theralink-logo-plain.png` returns broken/empty content. Email clients then likely fall back to showing the alt or a broken image, but the screenshot suggests the dark logo is still being served (cached or the file isn't actually transparent).

Also, even if a real PNG existed in `/public`, it's only available after the user **publishes** the app. The published site at `theralinkapp.lovable.app` may still serve the old version.

## Plan

1. Generate a real transparent PNG of the TheraLink wordmark/logo using ImageMagick in `/tmp`, then copy it to `public/theralink-logo-plain.png` (overwriting the broken text file). Use the brand purple `#7c5cbf` text on transparent background, sized ~400x120px.

2. Verify the PNG is valid (file type check + visual QA by viewing it).

3. Remind the user they MUST click **Publish → Update** for the new logo file to be served at `theralinkapp.lovable.app/theralink-logo-plain.png` — until then, emails will keep showing the broken/old image.

4. After they publish, re-trigger `send-test-reminder` to resend the sample to `boluwatifeadegboro3@gmail.com`.

### Files to modify
- `public/theralink-logo-plain.png` — replace broken text file with a real transparent PNG

### Note
No edge function changes needed (URL is already correct). The fix is generating a valid image file + publishing.
