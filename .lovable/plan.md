

## Goal
Propagate the cream/sage editorial design system (already live on the landing page) to every other surface in TheraLink — auth, onboarding, client dashboard, therapist console, tools, tracks, circles, progress, profile, settings, modals, toasts. Same Cormorant Garamond + Outfit, cream background, sage primary, gold italic accents, rust alerts.

## What's already done (from prior work)
- Global tokens in `src/index.css` are cream/sage/gold/rust.
- `tailwind.config.ts` fonts: `sans = Outfit`, `display = Cormorant Garamond`.
- Core primitives updated: `Button`, `Card`, `Input`, `Textarea`, `Badge`, `Footer`.
- Landing page fully converted.

## What's still inconsistent
Internal app screens still carry leftover styling from the previous "minimal clinical" system: hard-coded colours (forest green `152 45% 38%`, `bg-card` light grey, `bg-black`, `text-white` defaults), 0.75rem radii, sans-only headings, and missing eyebrow/italic-gold treatments. They inherit the new tokens but don't yet use the editorial typography or the warm surface stack.

## Scope of this pass

### 1. Sweep remaining UI primitives
Bring the rest of the Radix wrappers into the system so every modal/menu/popover inherits cream surfaces and sage focus rings:
- `src/components/ui/`: `select.tsx`, `dialog.tsx`, `sheet.tsx`, `popover.tsx`, `dropdown-menu.tsx`, `tabs.tsx`, `toast.tsx`, `sonner.tsx`, `alert.tsx`, `tooltip.tsx`, `command.tsx`, `accordion.tsx`, `checkbox.tsx`, `radio-group.tsx`, `switch.tsx`, `progress.tsx`, `slider.tsx`, `separator.tsx`, `avatar.tsx`, `skeleton.tsx`.
- Surfaces → `bg-card`, borders → `border-card-border` (1.5px), radius → `rounded-[20px]` for content panels, `rounded-pill` for chips.
- Focus rings → `ring-primary/20`, focus border → `border-primary`.
- Toasts: default cream/white, success sage tint, destructive rust tint. Drop any dark variants.

### 2. Typography sweep across all pages
Apply the editorial typography utilities (`.h-display`, `.h-section`, `.h-italic-gold`, `.eyebrow`, `.body-lg`, `.body`) everywhere headings/labels appear:
- Page headers across `src/pages/**` (Dashboard, Progress, Profile, TherapeuticTools, Tracks pages, Circles, Auth, Questionnaire, TherapistSignup, GetHelp, Contact, Privacy/Terms, etc.) → `<h1>`/`<h2>` get `.h-display` / `.h-section`; emphasis word wrapped in `<em class="h-italic-gold">`.
- Section labels / kicker text → `.eyebrow`.
- Body copy → Outfit weights 300–400 via the new utilities.
- Replace any `font-bold` on display headings with `font-light` (Cormorant Garamond reads light).

### 3. Client app shell
- `src/pages/Dashboard.tsx`, `src/components/dashboard/**` (hero, recommended-next-step, mood card, stat cards, streak, focus card): swap `bg-card` light-grey usage for the new white Card primitive; convert headings to `.h-section`; keep dark-ink CTA pill (already correct via Button primitive).
- `src/components/MobileBottomNav.tsx`: `bg-background/85 backdrop-blur-xl`, top border `border-card-border`, active item `text-primary` with sage 2px indicator.
- `src/components/tracks/TracksHeader.tsx`, `src/components/circles/CirclesHeader.tsx`, any `TopBar` used in client pages: cream blurred background, sage logo text, eyebrow nav labels.
- AI chat / Spiral / journaling steppers: white card surface, sage send button, gold italic prompts, rust only for alert state.
- Charts (Progress, mood trends): stroke `hsl(var(--primary))` (sage), secondary series `hsl(var(--gold))`, alert series `hsl(var(--secondary))` (rust). Drop forest-green hex literals.

### 4. Therapist console
- `src/components/therapist/TopBar.tsx`, `Sidebar.tsx`: cream blurred shell, sage active state with left-border indicator, Outfit nav labels sentence-case.
- All cards under `src/components/therapist/dashboard/**`, `clients/**`, `sessions/**`, `clinical/**`, `tasks/**`, `homework/**`, `settings/**` use the shared Card primitive — no per-section glass/dark styles.
- Risk severity badges: sage = stable, gold = mixed, rust = high. Replace red/amber/green hex usages.
- "How It Works" guide card on the console: white surface, gold italic emphasis on the headline.

### 5. Auth + onboarding
- `src/pages/Auth.tsx` split panel: warm-white left brand panel with sage "Theralink" wordmark + gold radial wash; cream right form panel using new Input primitive. No dark gradients.
- Pre-signup questionnaire (`src/pages/Questionnaire.tsx` + config-driven steps): cream surface, sage progress bar, `.eyebrow` step labels, Cormorant question headings with gold italic emphasis on the key word.
- Therapist signup wizard (`/therapist-signup`): same treatment, dark-ink pill primary, sage progress.
- App tour overlays + WelcomeBackModal: white card, sage highlight ring, dark-ink dismiss pill.

### 6. Settings / Profile / static pages
- `src/pages/Profile.tsx`, settings sub-sections: every card → Card primitive, section dividers `border-card-border`, toggles use the new Switch styling.
- Hide the dark-mode toggle in Settings (app is cream-only). Clear any persisted `theme = 'dark'` on next load via a small effect on app boot.
- Static legal pages (Privacy, Terms, DPA, Contact, GetHelp): apply `.h-display` / `.h-section`, body copy in Outfit, sage links.

### 7. Cleanup
- Search-and-replace remaining hard-coded colour literals across the codebase: `bg-black`, `bg-[#0a0c0b]`, `text-white` (only allowed inside dark-ink button/badge contexts), `forest`/`#3dffa0`/`#65a8ff`, neon green/blue tokens. Replace with semantic tokens (`bg-background`, `bg-card`, `text-foreground`, `text-primary`, `text-secondary`).
- Remove any `font-serif` references that pointed at the old Crimson Pro stack — `font-display` already maps to Cormorant Garamond.
- Drop any leftover `0.75rem` border-radius literals on cards/buttons in favour of `rounded-[20px]` / `rounded-pill`.
- Audit `tailwind.config.ts` for stale colour aliases (`safety`, neon green/blue) and remove.

## Files

**Edited (high-impact)**
- `src/components/ui/`: `select.tsx`, `dialog.tsx`, `sheet.tsx`, `popover.tsx`, `dropdown-menu.tsx`, `tabs.tsx`, `toast.tsx`, `sonner.tsx`, `alert.tsx`, `tooltip.tsx`, `command.tsx`, `accordion.tsx`, `checkbox.tsx`, `radio-group.tsx`, `switch.tsx`, `progress.tsx`, `slider.tsx`, `separator.tsx`, `avatar.tsx`, `skeleton.tsx`.
- Client pages: `src/pages/Dashboard.tsx`, `Progress.tsx`, `Profile.tsx`, `TherapeuticTools.tsx`, `GetHelp.tsx`, `Contact.tsx`, `PrivacyPolicy.tsx`, `Terms.tsx`, `Dpa.tsx`, `Questionnaire.tsx`, `Auth.tsx`, `TherapistSignup.tsx`.
- Client components: `src/components/dashboard/**`, `src/components/MobileBottomNav.tsx`, `src/components/tracks/TracksHeader.tsx`, `src/components/circles/CirclesHeader.tsx`, AI chat surfaces, Spiral surfaces, journaling steppers.
- Therapist components: `src/components/therapist/TopBar.tsx`, `Sidebar.tsx`, `dashboard/**`, `clients/**`, `sessions/**`, `clinical/**`, `tasks/**`, `homework/**`, `settings/**`.
- `tailwind.config.ts` — prune stale colour aliases.

**Not touched**
- Backend, RLS, edge functions, i18n keys, routing, auth flows, data fetching.
- `src/integrations/supabase/**`, `.env`, `package.json`.
- Landing page (already converted).
- Core primitives already done: `Button`, `Card`, `Input`, `Textarea`, `Badge`, `Footer`, `index.css`, `index.html`.

## Verification
- Every internal screen loads on `#f7f4ef` cream — no dark or hard-grey surfaces.
- Headings render in Cormorant Garamond (light, 300–400) across dashboard, therapist console, auth, onboarding, settings, modals.
- Body text in Outfit; eyebrows in 11px uppercase sage; italic emphasis in gold.
- Primary buttons everywhere are dark-ink pills that hover sage.
- Cards everywhere: white, 1.5px `#e8e4de` border, 20px radius, soft shadow.
- Inputs everywhere: warm-white, sage focus ring.
- Therapist risk indicators: sage / gold / rust only — no red/amber/green hex literals remain.
- Toasts, dialogs, popovers, dropdowns, tooltips all inherit cream surface + sage focus ring.
- Mobile bottom nav and all sticky headers: cream blurred background, sage active indicator.
- Mobile (393×587): 4.5:1 contrast on body text, no horizontal scroll, bottom nav respects safe-area.
- Dark-mode toggle is hidden in Settings; any stored `theme=dark` is neutralised on boot.

