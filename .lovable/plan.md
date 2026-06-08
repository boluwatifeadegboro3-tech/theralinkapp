## Plan

A bundle of fixes across onboarding, dashboard layout, library, journal, moment reflection, and footer routing.

### 1. Onboarding "What's been on your mind?" — make customizable
File: `src/components/onboarding/LifeExperienceStep.tsx`
- Add a free-text input under each group ("Add your own…") that appends a custom item (id prefixed `custom:`) to the user's selection for that group.
- Custom items render as chips alongside presets, removable on click.
- Persisted into the same `UserLifeExperience[]` shape so no DB change needed.

### 2. "Tell us what you are carrying" → 404
- Audit the welcome card CTA target route. Likely points to a path with no matching React Router entry (e.g. `/carrying` or `/support-path`).
- Fix by pointing it at the existing build-support-path / spiral entry route, or add the missing route to `src/App.tsx`.

### 3. Dashboard + every internal screen full-width on desktop
- The project memory pins internal pages with `md:ml-0 md:pl-12` and capped widths. User wants full-screen expand on PC.
- Update the shared app shell wrapper (and Dashboard / Library / Journal / Reflections / Progress / Find Support / Moments) so the main container uses `w-full max-w-none` on `md+` instead of the current narrow `max-w-*` caps. Mobile layout unchanged.
- Update the design memory to reflect "full-width on desktop, centered mobile."

### 4. Footer / global footer not visible on PC
- The dashboard screenshot shows no footer on desktop. Verify the public `<Footer />` is rendered only on landing, and the in-app shell has no footer or a hidden one. Add a slim app footer (links: Privacy, Terms, Contact, version) visible on `md+` for authenticated pages, or restore the existing `<Footer />` mount for internal routes if it was conditionally hidden.

### 5. Moment reflection (better / same / worse) must DO something, not just redirect
File: `src/components/moments/MomentReflection.tsx`
Currently logs and calls `goBack()` after 900ms. Change behavior per answer:
- **better** → show a short affirming card ("Good — that's worth noticing") with options: "Save as reflection", "Back to dashboard".
- **same** → suggest a follow-up tool (e.g. another grounding moment, or Companion read) inline.
- **worse** → escalate: surface "Try a deeper reset" (link to `/sit` or `/emergency-calm`) and a "Talk to someone" link to `/get-help`.
- Keep `skip` as the only path that simply returns.

### 6. Journal back-button loop
- When the user taps Back from inside a journal entry, the app currently routes back to the "Plan vs Guided Journal" picker, which re-triggers the picker repeatedly.
- Fix: in the journal entry route, override `useSmartBack` fallback to `/dashboard` (not the picker) and ensure the picker isn't pushed onto the nav stack when entering an entry directly.

### 7. "Today's plan" must refresh every 24h
- File: `src/hooks/useDailyPlan.ts` (and `generate-daily-plan` edge function).
- Add a check on Dashboard mount: if the stored plan's `generated_at` is older than 24h (or date != today UTC), call the generator and replace; otherwise keep cached.
- Add a localStorage `daily_plan_date` guard to prevent duplicate calls per session.

### 8. Library — keep Programs only, remove Companions
File: `src/pages/Library.tsx`
- Remove the Companions card and any conditional rendering / routes that surface it from Library.
- Keep Programs card as the sole entry. Page intro copy updated to "Longer arcs you can return to. Read in any order."
- Leave Companions feature reachable elsewhere if it exists (no deletion of `/companions/:id` route), just removed from Library hub.

### 9. Journal redesign — "journal history with add-new"
File: `src/pages/Journal.tsx` (or current journal route) + related components.
- Remove the check-in history view from the journal page.
- New layout:
  - Header "My Journal" + "Write new entry" primary button.
  - List of past **journal** entries (not check-ins) with date, mood tag, snippet, and a private/shared lock toggle per entry (same UX as Reflections — tap lock to share with therapist).
  - Empty state: "No journal entries yet — start writing."
- New entries default to **private**; toggle to **shared** persists to a `shared_with_therapist` boolean on the journal row.

### 10. Between-session support card swap
File: dashboard between-session grid (where "Your memory" tile appears).
- Remove the "Your memory" tile.
- Replace with two tiles:
  - **Check in** → routes to `/check-in`.
  - **Check-in history** → routes to existing check-in history view (the one previously living inside Journal).

### 11. Footer Reflection icon routing
- The bottom-nav / footer "Reflection" item currently routes to `/journal`. Change its `to` to `/reflections` (the same route the Settings "Reflection" entry uses).
- Journal becomes its own separate item or accessed from dashboard/library only.

### 12. Journal entry privacy toggle
- Mirror the Reflection privacy pattern: each journal entry has a lock icon; tap toggles `shared_with_therapist`. Default private. Show the same "Your journal is private by default — tap the lock to share" banner.
- DB: if the journal table doesn't already have `shared_with_therapist boolean default false`, add a migration with grants + RLS policy update so therapists can `SELECT` only rows where `shared_with_therapist = true` for their linked clients.

### 13. Theme toggle not working
- Verify Settings theme switch writes to `localStorage` and toggles the `dark` class on `<html>`. Likely either the class isn't applied at root or `tailwind.config.ts` doesn't have `darkMode: 'class'`. Fix whichever is broken and persist across reloads via the existing theme provider.

### Out of scope
- No changes to therapist portal, billing, or auth flows.
- No language/i18n key additions beyond English strings for new copy.

### Technical notes
- Routes touched: `/dashboard`, `/library`, `/journal`, `/reflections`, moment pages, bottom-nav config.
- One small migration only if journal table lacks `shared_with_therapist`.
- Layout change is a single shell wrapper update plus a memory rule update.
