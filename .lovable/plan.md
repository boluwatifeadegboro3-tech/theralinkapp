# Native-feeling back navigation

Today every back button hard-codes `navigate('/dashboard')` (or `<Link to="/dashboard">`). That resets the user to the home screen even when they came from Companion → Journal Prompt → Reflection. This plan makes back buttons follow real navigation history and restores scroll position when returning.

## 1. Shared `useSmartBack` hook

New file: `src/hooks/useSmartBack.ts`

- Tracks an in-session navigation stack in `sessionStorage` (key: `tl_nav_stack`), updated on every route change via a small `<NavigationTracker />` mounted inside `RootLayout`.
- Exposes `goBack(fallback = '/dashboard')`:
  - If the internal stack has a previous in-app entry → `navigate(-1)`.
  - Otherwise (direct deep-link, external referrer, fresh tab) → `navigate(fallback, { replace: true })`.
- Also exposes `canGoBack` so headers can hide/replace the button on first-load deep links if desired.

Why a custom stack instead of pure `navigate(-1)`: React Router cannot tell if `history.length > 1` was inherited from another origin. The stack confirms the previous entry belongs to this app.

## 2. `SmartBackButton` component

New file: `src/components/navigation/SmartBackButton.tsx`

A drop-in replacement that mirrors the styles currently used (`ghost` button, `ArrowLeft` icon, optional label from `nav.back` / `nav.dashboard` i18n key). Props: `fallback?: string`, `label?: string`, `variant?`, `size?`, `className?`.

## 3. Scroll restoration

- The app uses `AppScrollContainer` (a custom scroll element) on most authenticated pages, plus native window scroll elsewhere.
- New `src/components/navigation/ScrollRestoration.tsx` mounted in `RootLayout`:
  - On every `POP` navigation, restore the saved scroll for that history entry (keyed by `history.state.key`).
  - On `PUSH`/`REPLACE`, save the current scroll position of the active `AppScrollContainer` (looked up by `id="main-content"`) and `window.scrollY` to `sessionStorage` before unmount.
- `AppScrollContainer` gets a tiny addition: it registers its ref globally so the restorer can read/write its `scrollTop` without each page wiring it up.
- Pages that intentionally scroll-to-top (e.g. fresh forms) can opt out with a `data-no-restore` attribute.

## 4. Replace existing back wiring

Sweep these files and swap their hard-coded `navigate('/dashboard')` / `<Link to="/dashboard">` back affordances for `<SmartBackButton />` (keeping `/dashboard` as the fallback). Visual layout untouched.

- `src/components/moments/MomentChrome.tsx` (used by all `/moments/*`)
- `src/components/moments/MomentReflection.tsx`
- `src/pages/SupportChat.tsx` (Thera/companion chat)
- `src/pages/Journal.tsx`
- `src/pages/JournalNewEntry.tsx`
- `src/pages/Reflections.tsx`
- `src/pages/Library.tsx`
- `src/pages/Sit.tsx`
- `src/pages/SkillLibrary.tsx`
- `src/pages/Tracks.tsx`
- `src/pages/TherapeuticTools.tsx`
- `src/pages/tools/ColdReset.tsx`, `src/pages/tools/TIPP.tsx`
- `src/pages/Growth.tsx`, `src/pages/Progress.tsx`, `src/pages/Activity.tsx`, `src/pages/Notifications.tsx`
- `src/pages/MyTherapist.tsx`, `src/pages/Memory.tsx`, `src/pages/EveningRitual.tsx`, `src/pages/StabilitySprint.tsx`
- `src/pages/FocusAreas.tsx`, `src/pages/focus/SupportPath.tsx`
- `src/pages/AppGuide.tsx`, `src/pages/AITransparency.tsx`, `src/pages/Contact.tsx`, `src/pages/GetHelp.tsx`
- `src/components/tracks/TracksHeader.tsx`, `src/components/circles/CirclesHeader.tsx`

Excluded (intentional resets, not "back"):
- `Auth.tsx`, `Onboarding.tsx`, `RoleSelect.tsx`, `TherapistSignup.tsx`, `TherapistPending.tsx`, `BecomeTherapist.tsx`, `EnterpriseSetup.tsx` — these are flows where `/dashboard` is the explicit completion target, not a back action.
- Legal/static pages (`PrivacyPolicy`, `Terms`, etc.) that link to `/` — leave as-is unless they have a back arrow, in which case swap.
- Browser hardware back (Android) already follows history; no change needed.

## 5. Edge cases

- Modals/drawers (Spiral session, Welcome Back, etc.) do not change route, so they are unaffected.
- Auth-gated pages: if `goBack` lands on a route the user no longer has access to, the existing guards in those pages will redirect — acceptable.
- Deep-linked share/email links: stack is empty → fallback to `/dashboard` (or page-specific fallback like `/journal` for `/journal/new`).
- `replace: true` navigations (e.g. post-auth redirect) are not pushed onto the stack, so back won't bounce into `/auth`.

## Technical notes

- Use `useNavigationType()` and `useLocation()` from `react-router-dom` for stack tracking.
- Scroll values stored as `Record<historyKey, { win: number; main: number }>` in `sessionStorage`, capped at ~50 entries (LRU).
- `AppScrollContainer` already exposes a ref; add a `useEffect` that registers it in a module-level `Map` keyed by `id` for the restorer to read.
- No backend, no schema, no edge function changes.
