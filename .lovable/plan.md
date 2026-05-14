## 1. Move Discoverability into the therapist portal only

**Today:** `DiscoverabilitySection` is rendered inside `src/pages/Profile.tsx` (the universal profile page), gated by role. The user wants it to live exclusively inside the **therapist portal**, alongside the rest of the therapist-only tools.

**Changes:**
- Remove the `DiscoverabilitySection` import and render block from `src/pages/Profile.tsx`.
- Add it to `src/components/therapist/TherapistSettingsView.tsx` — placed after the existing availability / notification cards in the Settings tab of the therapist portal (`/therapist` → Settings).
- This keeps "everything we've been discussing about therapists" (discoverability, public listing, find-a-therapist surfacing) in one place: the therapist portal Settings view.

No behaviour or copy changes inside the section itself — it just moves location.

## 2. Theralink favicons & touch icon

**Today:** `index.html` references `/theralink-logo.png` for every favicon size, and there is no real `favicon.ico`, no dedicated `apple-touch-icon.png`, and no sized PNGs. iOS Safari "Add to Home Screen" and most browser tabs do not render the logo crisply at small sizes.

**Generate from `public/theralink-logo.png` using ImageMagick (via nix):**
- `public/favicon.ico` — multi-size (16, 32, 48)
- `public/favicon-16x16.png`
- `public/favicon-32x32.png`
- `public/favicon-96x96.png`
- `public/apple-touch-icon.png` — 180×180

**Update `<head>` in `index.html`** to:
```html
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
```
Replacing the current 5 lines that all point to `theralink-logo.png`.

## 3. OG image

**Today:** `public/og-image.png` already exists and is referenced. I'll spot-check it to confirm it shows the Theralink wordmark + tagline on the deep forest background. If it's the Lovable default or generic, I'll regenerate it via the image generator at 1200×630 with:
- Background `#1e3a2f`
- "Theralink" wordmark in cream `#f7f4ef`, Cormorant Garamond italic
- Tagline "The OS for modern mental healthcare" in smaller Outfit underneath

Meta tags for `og:image` / `twitter:image` are already correct — no change needed there.

## 4. Title, description, twitter copy

**Today:** Existing copy is therapist-focused ("Reduce admin, manage your caseload..."). The user supplied new copy that's broader ("A quieter place for the work between therapy sessions").

**Update `index.html` to:**
- `<title>Theralink — The OS for modern mental healthcare</title>`
- `description`: "A quieter place for the work between therapy sessions. For therapists in private practice and the people they support."
- `og:title`, `og:description`, `twitter:title`, `twitter:description` to match the user's exact strings.

Existing canonical, JSON-LD, fonts, and OG image tags stay.

## 5. manifest.json

**Today:** `public/manifest.json` has `name: "THERALINK"` (all-caps) and uses `/theralink-logo.png` as the only icon. Theme color is `#7c3aed` (purple — leftover Lovable default).

**Update to:**
- `name`: "Theralink"
- `short_name`: "Theralink"
- `theme_color`: `#1e3a2f` (forest green, matching brand)
- `background_color`: `#f7f4ef` (cream)
- `icons`: reference the new `apple-touch-icon.png` (192-equivalent) plus a generated 512×512 from the logo for PWA install.

## 6. Lovable branding sweep

I'll grep the codebase for any "Lovable" / "Made with Lovable" references in user-facing surfaces:
- Footers, error pages, share cards, page metadata.
- Skip `src/integrations/lovable/index.ts` (auto-generated SDK file).
- Skip dev-only files (test mocks, READMEs, agent comments).

Anything in user-visible UI gets removed or relabelled to Theralink.

I'll also call `publish_settings--set_badge_visibility` with `hide_badge: true` so the "Edit with Lovable" badge stops appearing on the published site.

## 7. Verification

After shipping I'll confirm:
- `public/favicon.ico`, `apple-touch-icon.png`, sized PNGs all exist and are non-zero.
- `index.html` head matches the spec above.
- `manifest.json` no longer has purple theme or all-caps name.
- Published badge is hidden.
- Walk you through the three live checks (incognito tab favicon, iOS Add-to-Home-Screen, LinkedIn DM OG preview).

## Technical notes

- ImageMagick is available via `nix run nixpkgs#imagemagick -- convert ...` for icon generation from the existing `public/theralink-logo.png`.
- No database migrations or edge function changes in this plan.
- No behaviour change to Find-a-therapist, session requests, or moderation queue — those already work as built last turn. This plan only relocates the Discoverability UI and refreshes branding assets.
