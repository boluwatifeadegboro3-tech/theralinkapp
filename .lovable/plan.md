## Goal
Make every screen visibly sit on cream (#f7f4ef) with white only on raised card surfaces, sage/forest accents, and no stray white, grey, blue, or default browser colours.

## What's already correct
The semantic tokens in `src/index.css` already encode the requested palette (`--background` cream, `--primary` sage, `--card` white, `--card-border` cream deep, `--foreground` ink, gold/rust accents). Most screens already consume these via `bg-background`, `bg-card`, etc. The work is to (1) extend tokens for the new named shades, (2) purge a small set of hardcoded violations, (3) re-skin a few hero/highlight surfaces (Today's Focus, pre-session digest, therapist sidebar) to use forest, and (4) audit each screen.

## Step 1 — Extend the design token system (`src/index.css`, `tailwind.config.ts`)
Add named semantic tokens so components stop reaching for raw hex/Tailwind defaults:

- `--cream` (#f7f4ef), `--cream-deep` (#efeae0)
- `--sage` (#4a7c6a), `--sage-soft` (#8aa89a), `--sage-pale` (#d8e2dc)
- `--forest` (#1e3a2f), `--forest-soft` (#2d5142)
- `--gold` (#b8975a), `--rust` (#c4623a)
- `--ink` (#2a2620), `--ink-soft` (#5a544c), `--ink-muted` (#8b8478)

Tighten existing tokens to match the spec exactly (`--foreground` → ink #2a2620, `--muted-foreground` → ink-soft, `--faint-foreground` → ink-muted, `--card-border`/`--border` → cream-deep #efeae0, `--input` → white). Expose all as Tailwind utilities (`bg-cream`, `bg-forest`, `text-ink-muted`, etc.) in `tailwind.config.ts`.

## Step 2 — Purge hardcoded white/grey/black
Sweep these files and replace literal `bg-white`, `bg-gray-*`, `bg-slate-*`, `bg-neutral-*`, `text-white`, `border-gray-*`, and `#fff*` page backgrounds with semantic tokens (`bg-card`, `bg-background`, `bg-forest`, `text-cream`, `border-card-border`, etc.). Keep `bg-white` only inside legitimate card surfaces (will be migrated to `bg-card`).

Files to edit:
- Pages: `Onboarding.tsx`, `RoleSelect.tsx`, `Founder.tsx`, `Journal.tsx`, `JournalNewEntry.tsx`, `CheckInFlow.tsx`, `Growth.tsx`, `TherapistMarketplace.tsx`, `tools/ColdReset.tsx`
- Dashboard: `CheckInPromptCard.tsx`, `DailyFocusCard.tsx`, `TodaysPlanCard.tsx`, `JourneyPill.tsx`, `ReflectEntryCard.tsx`, `MoodQuickCard.tsx`, `NextSessionCard.tsx`, `AIInsightsPanel.tsx`
- Therapist: `TherapistHeader.tsx`, `dashboard/HomeView.tsx`, `TherapistSidebar.tsx` (forest skin)
- Components: `findSupport/DirectoriesSection.tsx`, `journal/EntryDetailDialog.tsx`, `journal/MoodCalendar.tsx`, `history/HistoryInsightBanner.tsx`, `achievements/AchievementBadge.tsx`, `enterprise/OrgBillingTab.tsx`, `settings/DiscoverabilitySection.tsx`, `skills/SkillStreakBadge.tsx`, `tools/anxiety/ExposureLadder.tsx`, `tools/emotional-regulation/TIPPSkillTool.tsx`, `tools/transitions/ChangeReadinessWorksheet.tsx`, `reports/ProgressReportGenerator.tsx`
- Landing (editorial): `EditorialHero.tsx`, `TestimonialsGrid.tsx`, `EditorialSocialProofBar.tsx`, `QuoteBand.tsx`, `HeroPreviewCards.tsx`, `EmailCaptureForm.tsx`

Excluded per spec: `pages/moments/*` (Anger, Grief, Overwhelmed, FarAway, Ground, Spiralling) — each keeps its own palette. The branded splash in `index.html` is untouched.

## Step 3 — Re-skin highlight surfaces to forest
- `YourPathTodayCard` (Today's Focus hero): forest background, cream text, step cards `rgba(247,244,239,0.07)`, active step `0.14`, sage-soft time labels, cream arrows at 40% opacity.
- Therapist pre-session digest card: same forest treatment.
- Therapist desktop sidebar (`TherapistSidebar.tsx`): forest background with cream text/icons, sage hover.
- Home moments grid: most-relevant Moment card receives `bg-forest text-cream` while siblings stay `bg-card border-card-border`.
- Notice card on home: `bg-sage-pale` with sage left border.

## Step 4 — Buttons, inputs, navigation primitives
- `components/ui/button.tsx`: default variant → `bg-forest text-cream`, `secondary` → `bg-sage text-cream`, `ghost`/`link` → sage text. Remove any `text-white`.
- Inputs (`components/ui/input.tsx`, `textarea.tsx`): white background, cream-deep border, placeholder `text-ink-muted italic`, focus ring sage.
- `MobileBottomNav`: white bar, cream-deep top border, active item sage, inactive ink-muted, centre check-in button sage with cream icon.
- Top app header: cream background, forest logotype, sage icon accents.

## Step 5 — Visual audit
After edits, open every route at mobile width and confirm cream backgrounds. Use a Playwright pass on key routes:
`/`, `/dashboard`, `/check-in`, `/journal`, `/journal/new`, `/history`, `/reflect`, `/library`, `/skill-library`, `/emergency-calm`, `/support-chat`, `/focus-areas`, `/profile`, `/settings`, `/onboarding`, `/role-select`, `/auth`, `/therapist`, `/therapist/clients`, `/therapist/welcome`, `/therapist/demo-client`, `/find-therapist`, `/get-help`, `/contact`, `/notifications`, `/memory`, `/activity`, `/progress`, `/growth`, `/tracks`, `/circles`, `/enterprise`, `/admin`. Screenshot and grep for any remaining plain-white surfaces; report the final list of updated screens.

## Out of scope (do not touch)
- The six Moments screens (`pages/moments/*`)
- The branded loading animation (`index.html`, `SplashScreen.tsx`)
- Any screen with an intentional dark/coloured background already shipped (Emergency Calm hero, Spiralling timer, etc.)
- Business logic, data, routing — presentation only.

## Risks
- Theme tokens already drive most UI, so widening them safely affects shadcn primitives globally. Will verify by spot-checking critical flows (auth, check-in, AI chat) post-change.
- Therapist sidebar forest skin needs contrast tuning on hover/active states to stay legible.
