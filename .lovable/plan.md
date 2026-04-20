

## Goal
Re-do the 4 Quick Wins thoroughly — audit what's already there, fix anything weak, and close remaining gaps. No regressions to design or behaviour.

## Current state (audit results)

| # | Quick Win | Status | What's still off |
|---|-----------|--------|------------------|
| 1 | `_headers` cache file | ✅ Exists | Missing rules for `.js/.css/.woff2` outside `/assets/`, no header for `og-image.png`, no `/sw.js` no-cache rule (PWA needs fresh SW) |
| 2 | Vite code splitting | ✅ Configured | Landing still pulls `vendor-radix` (Tooltip + Dialog used by `Button asChild`/Sonner indirectly), `useFadeInOnScroll` runs on hero in `LandingSections`, `TestimonialCarousel` ships `lucide-react` icons unminified |
| 3 | WebP + width/height | ⚠️ Partial | Hero ✅. **Missing dimensions on**: `TherapistCard` avatar, `TherapistProfile` avatar, `TherapistProfilePage` avatar, `OrgSettingsTab` logo, `Enterprise` logo, `AppTour` logo, `SupportChat` avatars, `ChatMessage`, `TypingIndicator`, `EmergencyRegulationButton`. None use `loading="lazy"`/`decoding="async"` either |
| 4 | Tailwind content paths | ✅ Tight | Already `./index.html` + `./src/**/*.{ts,tsx}`. Nothing to fix here |

## Phase 1 — Harden `_headers`
Add rules so every static asset gets a long cache, HTML/SW stay fresh:
```
/assets/*
  Cache-Control: public, max-age=31536000, immutable

/*.js
  Cache-Control: public, max-age=31536000, immutable
/*.css
  Cache-Control: public, max-age=31536000, immutable
/*.woff2
  Cache-Control: public, max-age=31536000, immutable

/sw.js
  Cache-Control: no-cache
/registerSW.js
  Cache-Control: no-cache
/manifest.webmanifest
  Cache-Control: no-cache

/*.html
  Cache-Control: no-cache
/index.html
  Cache-Control: no-cache

/og-image.png
  Cache-Control: public, max-age=86400
/favicon.ico
  Cache-Control: public, max-age=86400
/theralink-logo.png
  Cache-Control: public, max-age=86400
```

## Phase 2 — Tighten code splitting
- **Move `useFadeInOnScroll` out of the lazy chunk's first paint**: in `LandingSections.tsx`, gate the IntersectionObserver behind `requestIdleCallback` so it never blocks hydration of the lazy chunk.
- **Split `vendor-radix` further**: separate `@radix-ui/react-tooltip` + `@radix-ui/react-dialog` (used by AppShell only) from the rest, so landing's tiny radix usage doesn't drag the whole bundle.
- **Add a `vendor-icons` chunk** for `lucide-react` so icon trees are cached independently (icons appear in nearly every chunk today).
- **Verify** the `Footer` lazy boundary actually defers — currently it renders unconditionally inside `<Suspense>` at mount; wrap it in a `LazySection` so it only hydrates when scrolled into view.

## Phase 3 — Image audit pass (no design change)
For every `<img>` listed above:
- Add explicit `width` + `height` attributes (use the rendered CSS px size; CSS continues to control display).
- Add `loading="lazy"` (except above-the-fold hero/logo).
- Add `decoding="async"`.
- Therapist avatars: also add `referrerPolicy="no-referrer"` if loaded from external Supabase storage URLs (prevents 3rd-party cookie warnings).

Files touched: `TheralinkLogo.tsx` (already done — verify), `marketplace/TherapistCard.tsx`, `marketplace/TherapistProfile.tsx`, `pages/TherapistProfilePage.tsx`, `enterprise/OrgSettingsTab.tsx`, `pages/Enterprise.tsx`, `onboarding/AppTour.tsx`, `support/SupportChatContainer.tsx`, `support/ChatMessage.tsx`, `support/TypingIndicator.tsx`, `emergency/EmergencyRegulationButton.tsx`.

## Phase 4 — Tailwind content paths
Already correct in `tailwind.config.ts`. **No change needed** — confirmed `content: ["./index.html", "./src/**/*.{ts,tsx}"]`.

## Files to change
- `public/_headers` — expanded ruleset (Phase 1)
- `vite.config.ts` — refined `manualChunks` split (Phase 2)
- `src/components/landing/LandingSections.tsx` — defer fade observer (Phase 2)
- `src/pages/Landing.tsx` — wrap `Footer` in `LazySection` (Phase 2)
- 10 image files listed in Phase 3 — dimensions + `loading="lazy"` + `decoding="async"`

## Verification
After deploy, re-run Lighthouse mobile on theralinkapp.me. Acceptance:
- Cache-policy diagnostic = 0 KiB savings remaining
- "Properly size images" / "Image elements have explicit width and height" = pass
- Performance ≥ 90 first visit, ≥ 95 repeat visit
- No visual regression on landing, marketplace, dashboard

## Out of scope
- No new features, copy, or design changes
- No backend or RLS changes
- No further provider restructuring

