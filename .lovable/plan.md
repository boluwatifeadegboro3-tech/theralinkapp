# Site metadata refresh + scoped bottom-nav fade

Two unrelated changes bundled in one pass.

## 1. Update site title & meta description

Edit `index.html` so the head matches the new copy exactly. Replace the existing `<title>`, `description`, `og:title`, `og:description`, `og:image:alt`, `twitter:title`, `twitter:description`, `twitter:image:alt`, and the JSON-LD `description` fields:

- **Title** (tab, search heading, og, twitter): `Theralink – The operating system for modern mental healthcare`
- **Meta description** (search): `A quieter place for the days between. For therapists running a practice, and for anyone who just needs somewhere to put things down.`
- **Social description** (og + twitter): `Theralink – The operating system for modern mental healthcare`
- JSON-LD Organization + WebApplication `description`: same as the social description, kept consistent.

Also normalise to one-word **healthcare** everywhere in the codebase. Replacements found:

- `src/i18n/locales/en/support.json` — "professional mental health care" → "professional mental healthcare"
- `src/i18n/locales/en/landing.json` — already one word, no change
- Other localized JSON files use their own languages, not English "health care", so they are left alone.
- Migration SQL files and dev-only `EnterpriseSetup.tsx` ("NHS Trust / Healthcare") are already one word.

Nothing else in head needs to move. Canonical, robots, fonts, structured data type, OG image stay as they are.

## 2. Fix page-transition fade — scope to bottom nav only

### Remove the route-level fade
`src/App.tsx` currently wraps `<Outlet />` in `AnimatePresence` + `SoftTransition`, which fades the entire page (header + content + bottom nav) on every navigation. Replace `RouteFade` with a plain `Suspense` + `Outlet`, no motion wrapper. Drop the now-unused `AnimatePresence` and `SoftTransition` imports. Leave `SoftTransition` available for the components that still use it (modals, spiral, etc.).

### Tune the bottom-nav fade
`src/components/MobileBottomNav.tsx` already owns the scroll-driven fade via `useAppScroll`. Keep all of its show/hide logic; only adjust the motion to feel slow and consistent:

- `FADE_MS` 380 → **550ms**.
- Easing → `cubic-bezier(0.4, 0, 0.2, 1)` (ease-in-out) for both opacity and transform.
- Keep the 6px translateY drift; add a `backdrop-filter` transition so the existing `backdrop-blur-xl` eases in alongside opacity (toggle blur amount between `0px` when hidden and the Tailwind default when visible via inline style override).
- `prefers-reduced-motion`: keep the existing instant path (`transition: 'none'` + immediate unmount), no animation at all.

The component is already shared across every screen (mounted once at the root, gated only by `useIsMobile`), so behaviour is automatically identical on Dashboard, Check-in, Progress, Admin, Profile, etc. No per-page tweaks needed.

## Technical notes

- `index.html` edits are pure copy changes — no build implications.
- Removing `RouteFade` will make Suspense fallbacks (`<SplashScreen />`) appear without a cross-fade. That is the requested behaviour ("page content should appear instantly").
- `SoftTransition` import stays out of `App.tsx` but the file itself is kept; other surfaces still use it.
- `useBottomNavVisibility` consumers (e.g. `CaptureFab`) continue to receive the same boolean — only timing/easing changes.

## Out of scope

- No copy changes inside the app beyond the `support.json` "health care" → "healthcare" fix.
- No changes to `SoftTransition` itself; modals/spiral keep their current feel.
- No service-worker or sitemap edits.
