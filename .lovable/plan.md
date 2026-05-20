# Plan

## 1. Discoverability — no more "Submit for review"

`src/components/settings/DiscoverabilitySection.tsx`:
- Remove the "Submit for review" / "Pending review" / "Changes requested" / rejection-reason flow entirely.
- Toggle "List me on Find a therapist" goes live the moment all required fields are present. Required fields are inline-validated (name, modality, region, bio ≤280, photo, accreditation body, accreditation number).
- Replace the bottom CTA with **Save and go live** that writes `discoverable=true` and `discoverable_status='approved'` so the existing marketplace filters keep working, with `discoverable_submitted_at=now()` and `discoverable_rejection_reason=null`.
- Drop the `notify-admin-new-listing` invocation and the StatusBadge.
- Toggling off still flips `discoverable=false` instantly (unchanged).
- The new red-banner approval notification (`discoverability_decision`) is no longer needed for this user flow, but we leave the trigger in place harmlessly since no row will ever flip to `pending`/`rejected` from this UI.

No DB migration required — we just stop using the pending/rejected states.

## 2. Header bell cleanup

`src/components/dashboard/DashboardHeader.tsx`:
- Remove `<MessageNotificationBell />` and its import. Only `<NotificationBell />` (soft sage dot, no red count) remains. Messages still surface inside `/notifications` and `/messages`.

## 3. Bottom navigation — reliable auto-hide

`src/components/MobileBottomNav.tsx`:
- Keep `position: fixed; bottom: 0; left: 0; right: 0` but anchor against the dynamic viewport: add `bottom: 0` with a wrapper height using `100dvh` semantics — concretely, set inline style `paddingBottom: 'max(env(safe-area-inset-bottom), 0px)'` (already present) and add `bottom: 0` (already). Add CSS custom prop `--bottom-nav-height: calc(56px + env(safe-area-inset-bottom))` on `:root` via `src/index.css` so other components can offset by it.
- Replace the current scroll logic with this rule set:
  - Compute `currentY = window.scrollY` and `maxY = document.documentElement.scrollHeight - window.innerHeight`.
  - Always show if `currentY <= 10` (top) OR `currentY >= maxY - 10` (bottom).
  - Otherwise: if `delta > 10` hide, if `delta < -10` show. Ignore deltas inside the threshold so micro-scrolls don't toggle.
  - Reset `lastScrollY` on `resize` and on `visibilitychange` so iOS toolbar collapse never leaves it stuck.
  - Use `transform: translateY(100%)` (hidden) / `translateY(0)` (shown) with `transition: transform 200ms ease-out`.
- Add a safety re-show on `scrollend` / 800ms inactivity so it can never get stuck off-screen.

`src/index.css`:
- Add the `--bottom-nav-height` token described above.

Dashboard / page bodies:
- `Dashboard.tsx` currently uses `pb-28 md:pb-0`. Change to `pb-[var(--bottom-nav-height)] md:pb-0` and add an extra `+ 16px` of breathing room via a wrapper class, so last cards aren't hidden behind the bar.

Floating "+" button (`CaptureFab.tsx`):
- Pin it to `bottom: calc(var(--bottom-nav-height) + 16px)` instead of a fixed offset.
- Subscribe to the same visibility state via a tiny shared store (`src/hooks/useBottomNavVisibility.ts`) so the FAB slides with `translateY(var(--bottom-nav-height))` when the nav hides, never overlapping content or covering the bar. (CaptureFab is currently not mounted on Dashboard, but we wire it once for any page that does mount it.)

Works in mobile Safari, Chrome, and standalone PWA because we rely only on `window.scroll`, `env(safe-area-inset-bottom)`, and CSS transforms.

## 4. Six Moments — bespoke environments (additive, nothing removed)

The PDF defines six distinct, single-purpose screens. The current `MomentsGrid` routes all six into the shared `/emergency-calm` flow or `/tools/tipp`. Rewire each tile to its own dedicated screen and build the screens to spec. The existing `/emergency-calm` and `/tools/tipp` routes are preserved as deeper tools — nothing is deleted.

### Routing changes (`MomentsGrid.tsx`)
| Moment | New route |
|---|---|
| I'm spiralling | `/moments/spiralling` |
| I'm overwhelmed | `/moments/overwhelmed` |
| I need to ground myself | `/moments/ground` |
| I feel far away | `/moments/far-away` |
| I'm angry | `/moments/anger` |
| I'm grieving | `/moments/grief` |

`from=moment_<id>` query is preserved.

### Per-screen designs (built into the existing files under `src/pages/moments/`)

Shared chrome: top-left `×` close → `/dashboard`, eyebrow "MOMENT", soft "In crisis — get help now" link at bottom that routes to `/get-help`. Log a row to `user_tool_entries` (`tool_type='moment_<id>'`) on completion.

1. **Spiralling.tsx** — Deep-forest palette. Auto-starts a 4-7-8 breath circle that expands and contracts in sync with the text ("breathe in 4 / hold 7 / out 8"), 4 rounds, round counter underneath. Two soft exits: "Try grounding instead" → `/moments/ground`, "Talk to Thera" → `/companions`.
2. **Overwhelmed.tsx** — Soft cream palette. "Put some things down here" — one-line entry rows, add another, no expectation to explain. Two outcomes: "Pick one to look at →" opens a single-item reflection writer; "Or just leave it here and be done" closes with a gentle confirmation.
3. **Ground.tsx** — Warm earth palette (gold/cream). Stepped 5-4-3-2-1, one step active at a time with hint text ("name them out loud if you can"), completed steps fade. Quick swap to "Cold water" → `/tools/cold-reset`. "Talk to Thera" secondary.
4. **FarAway.tsx** — Dusk purple palette. Three anchors only — "Name where you are", "Find a strong sensation", "One sentence that's true right now". Open text inputs, no required answers, autosaves locally. Footer: "Slow body scan" → `/emergency-calm?start=body-scan`, "Talk to Thera".
5. **Anger.tsx** — Rust palette with subtle noise texture. Validation first ("Anger is information. Let's move it."). Three actions: primary somatic "Move it through your body — 90 seconds" (full-screen 90s timer with prompts: fists, breath, motion), secondary "Write what you can't say" (private free-write, never shared), tertiary "What's underneath?" (offered after the timer completes, never before). Footer: "Talk to Thera" / "I just need space" → `/dashboard`.
6. **Grief.tsx** — Soft sage-cream palette. A small flickering candle SVG in the corner (CSS keyframe). Copy: "Grief comes in waves, not stages." Three soft options: "Be with a memory" (open prompt), "Write something to them" (unsent letter, private), "Breathe through this wave" (90s slow witnessed breath). User can also just sit — the candle is enough.

### Routing
`src/App.tsx`:
- Add lazy routes for `/moments/spiralling`, `/moments/overwhelmed`, `/moments/ground`, `/moments/far-away`, `/moments/anger`, `/moments/grief` pointing to the upgraded files above.
- Old `/emergency-calm`, `/tools/tipp`, `/tools/cold-reset`, `/companions`, `/get-help` routes untouched.

### Adaptive ordering
Keep the existing `focusAffinity` sort in `MomentsGrid` — smarter, not different.

## Files

- Edited: `src/components/settings/DiscoverabilitySection.tsx`, `src/components/dashboard/DashboardHeader.tsx`, `src/components/MobileBottomNav.tsx`, `src/components/dashboard/CaptureFab.tsx`, `src/components/dashboard/MomentsGrid.tsx`, `src/pages/Dashboard.tsx`, `src/pages/moments/Spiralling.tsx`, `src/pages/moments/Overwhelmed.tsx`, `src/pages/moments/Ground.tsx`, `src/pages/moments/FarAway.tsx`, `src/pages/moments/Anger.tsx`, `src/pages/moments/Grief.tsx`, `src/App.tsx`, `src/index.css`.
- New: `src/hooks/useBottomNavVisibility.ts`.
- No DB migration.

## QA

- Toggle Discoverability with all fields → instantly live on `/therapists`, no review badge anywhere.
- Header on `/dashboard` shows exactly one bell (sage dot, no red).
- On a long page: scroll down → nav slides down in ~200ms; nudge up 12px → nav slides back; sit at top → always visible; reach bottom → always visible; nothing stays hidden after `scrollend`.
- Tap each of the six moments → lands in its bespoke environment matching the PDF; close `×` returns to dashboard; "In crisis" link visible on all six.
- iOS Safari standalone (PWA): nav clears home indicator; last card not hidden behind nav.
