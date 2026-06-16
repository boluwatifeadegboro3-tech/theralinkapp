# Full-Width Desktop Layout

Note: This overrides the existing memory rule "Internal apps left-pinned on desktop (md:ml-0 md:pl-12)". I'll update that memory once shipped.

## Goal

Make TheraLink use the full viewport width on screens ≥1024px via a true multi-column shell. Mobile (<768px) stays pixel-identical. Design tokens (colors, fonts, spacing, radii, shadows) unchanged.

## Approach: one shared `AppShell`, not per-page rewrites

Add a single `AppShell` wrapper used by all authenticated client pages, plus extend the existing `TherapistLayout` similarly. Each shell defines a CSS grid:

```text
lg+ client:     [Sidebar 220px] [Main 1fr] [RightRail 300px]
lg+ therapist:  [Sidebar 240px] [Main 1fr] [RightRail 320px]
md  (768–1023): [Sidebar 64px icon-only] [Main 1fr]   (right rail hidden)
sm  (<768):     existing mobile layout, bottom nav, no sidebar
```

Implementation: `grid grid-cols-1 md:grid-cols-[64px_1fr] lg:grid-cols-[220px_1fr_300px]` (therapist: 240/1fr/320). Right rail is `<aside>` with `hidden lg:block`. Sidebar collapses to icons at md, hidden at sm.

## Removing the narrow column

Strip `max-w-*` and `container mx-auto` from page-level wrappers (Dashboard, Growth, History, Journal, Profile, Settings, MyTherapist, Circles, SkillLibrary, Notifications, Contact, GetHelp, CheckIn, FocusAreas, TherapistMarketplace, JoinTherapist, therapist views). Replace with `w-full px-6 lg:px-8 py-6`. Drop the `md:ml-0 md:pl-12` left-pin pattern — the sidebar now owns left spacing.

## Readability rule

Long-form prose blocks (journal entry view, policy pages, single-column reading) keep `max-w-[680px]` on the prose container only. Headings, tables, charts, grids span the full main column.

## Page-specific composition

- **Client Dashboard (`/dashboard`)**: Sidebar = nav + Focus Areas mini + Moments quick links. Main = greeting, check-in, daily plan, between-session grid. Right rail = Thera AI quick access card + recent check-ins mini + next session card. Reuses existing cards; only the grid arrangement changes.
- **Therapist Dashboard**: Sidebar (existing `TherapistSidebar` extended to 240px). Main = caseload, alerts, tables. Right rail = `TodaysAppointments` + `SessionRequestsCard` + `QuickActionsBar`.
- **Find Support / TherapistMarketplace**: Full-bleed hero. Therapist cards → `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`. UK directory section stays 2×2.
- **Focus Areas**: `lg:grid-cols-[280px_1fr]` — category list left, options grid right.
- **Settings / Profile**: `lg:grid-cols-[240px_1fr]` — section nav left, content right. Mobile keeps existing collapsible sections.
- **Moments (6 screens)**: untouched, stay full-screen immersive on both breakpoints.
- **Thera AI chat**: stays centered, `max-w-[760px] mx-auto` retained.
- **Landing, auth, onboarding, marketing**: untouched.

## Breakpoints

- `<768px` mobile: no change
- `768–1023px` tablet: icon sidebar + single main column, right rail hidden
- `≥1024px` desktop: full three-column shell

## Files touched (approx.)

- New: `src/components/layout/AppShell.tsx`, `src/components/layout/ClientSidebar.tsx`, `src/components/layout/RightRail.tsx`
- Edit: `src/components/therapist/TherapistLayout.tsx`, `TherapistSidebar.tsx` (add right rail slot)
- Edit page wrappers to remove `max-w-*` / `container` and mount inside `AppShell`: Dashboard, Growth, History, Journal, JournalNewEntry, Profile, Notifications, MyTherapist, Circles, SkillLibrary, GetHelp, CheckIn, Contact, FocusAreas, TherapistMarketplace, JoinTherapist, Memory, Sit, EveningRitual, TherapeuticTools, Library, Activity, Progress, StabilitySprint
- Leave alone: Moments/*, SupportChat, Landing, Auth, Onboarding, RoleSelect, marketing/legal pages, Index

## Verification (after build)

Test at 1280, 1440, 1920 desktop widths and 375 mobile:
1. `/dashboard` shows 3 columns at ≥1024px; bottom nav + single column at 375px
2. Therapist `/therapist` shows 240/1fr/320 grid
3. `/find-support` therapist cards = 3 across at 1280+
4. `/focus-areas` 2-col layout
5. `/settings` 2-col layout
6. `/moments/spiralling` still full-screen
7. Thera AI chat still centered with constrained width
8. No horizontal scroll at any width

I'll capture screenshots at each width via `browser--view_preview` and walk you through them.
