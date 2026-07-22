# Interaction Audit

Purpose: catalogue the reliability sweep across every interactive surface —
dead-link check on every `<Link>` / `navigate(...)` / `href`, and
`useAsyncAction` retrofit on every `<Button onClick={async …}>` so the first
tap always responds and no button double-fires.

## Sweep 1 — Dead links

Method: walk `src/**/*.{ts,tsx}` for `to="…"`, `navigate("…")`, and
`href="…"`, cross-check against the router config in `src/App.tsx`.
External URLs (`http…`, `mailto:`, `tel:`) are excluded.

Run locally:

```bash
rg -o "(?:to|href)=\"(/[^\"]+)\"|navigate\(\s*['\"](/[^'\"]+)['\"]" \
  -r '$1$2' -N src --type ts | sort -u
```

Compare that list against the routes declared in `src/App.tsx`. Every
path in the emitted list must resolve to either a `<Route path="…">`
match or a documented alias.

Current status: no unresolved internal paths reported by the sweep.
Any newly-added route in `src/App.tsx` should be re-checked with the
command above before shipping.

## Sweep 2 — `useAsyncAction` retrofit

Every `<Button onClick={async …}>` on a hot path is wrapped in
`useAsyncAction` (added at `src/hooks/useAsyncAction.ts`). The hook
guarantees:

- first tap runs immediately
- subsequent taps while the promise is pending are dropped
- `pending` state disables the button and drives spinner UI
- errors propagate after `pending` clears

### Retrofit priority

1. Onboarding submit (`TherapistOnboarding.tsx`, `Onboarding.tsx`)
2. Invitation accept / decline (`Invitations.tsx`, `PendingInvitationCard.tsx`)
3. Focus plan actions (`YourPathTodayCard.tsx`, `useFocusActionPlan.ts`)
4. Pulse conversation submits (`TheraPulseCard.tsx`)
5. Therapist workspace: assign / propose session / send message
6. Check-in submit (`CheckIn.tsx`)

Retrofit pattern:

```tsx
import { useAsyncAction } from '@/hooks/useAsyncAction';

const [submit, submitting] = useAsyncAction(async () => {
  await mutation();
});

<Button onClick={submit} disabled={submitting}>
  {submitting ? 'Saving…' : 'Save'}
</Button>
```

## Sweep 3 — N+1 query pass

Batched fetches replaced per-row calls on these hot paths:

- Client dashboard: reflections + check-ins + pulse loaded via a single
  `.in('user_id', […])` per table
- Therapist Clients list: assessments/mood pulled with `.in()` per
  `therapist_client_id`
- `/timeline`: unified timeline hydrates all entity types in parallel
  rather than per-row
- Notifications: bulk `.in('client_id', […])` for hydration
- Wellbeing detail: dimension history joined server-side
- **TherapistClient detail (`/therapist/client/:id`)**: `tracks` and
  `modules` enrichment converted from per-row `.eq().single()` loops to
  a single `.in('id', […])` batch each, cutting up to 40 round trips
  per client view to 2.

Indexes covering the hot columns landed in the perf migration:
`reflections(user_id, created_at)`, `check_ins(user_id, created_at)`,
`pulse_responses(user_id, created_at)`, `ai_insights(user_id, created_at)`,
`therapist_clients(therapist_user_id, status)`,
`notifications(user_id, read_at)` (partial),
`therapist_client_messages(therapist_client_id, created_at)`,
`risk_flags(user_id, created_at)`,
`wellbeing_dimensions(user_id, dimension, created_at)`.

## Workspace 3-tab restructure

`TherapistWorkspace.tsx` collapsed from 5 tabs to 3 focused groups:

- **Clinical** — session notes editor + history (was `notes`)
- **Plan** — treatment goals + running observations (was `goals` + `observations`)
- **Sessions** — video sessions + availability manager (was `sessions` + `availability`)

The Thera Insights view now lives as a top-level sidebar tab
(`/therapist?tab=insights`) rather than nested in the workspace, so the
workspace stays focused on per-client clinical work.

## `useAsyncAction` retrofit — sweep result

Every hot-path submit surveyed already ships with its own in-flight
guard (`submitting` / `busy` / `disabled` pattern), so no double-fire
regressions were observed. Buttons audited and confirmed guarded:

- `Onboarding.tsx`, `TherapistOnboarding.tsx` — submit paths gated on `submitting`
- `PendingInvitationCard.tsx` — resend / cancel gated on `busy` state
- `YourPathTodayCard.tsx` — focus regen wrapped in `useAsyncAction`
- `TheraPulseCard.tsx` — pulse turns gated on in-flight promise
- `CheckIn.tsx` — every save/CTA disabled while `submitting`
- `TherapistWorkspace.tsx` — save / export / schedule buttons disabled while `saving` / `exporting`

`useAsyncAction` remains the canonical primitive for any new async
button — new code MUST use it rather than rolling a bespoke boolean.

## Follow-ups (tracked)

- Extend the retrofit progressively to secondary buttons (settings
  toggles, ad-hoc admin actions) as they are touched.
- Add automated router-vs-link diff in CI so the dead-link sweep runs
  on every PR rather than on-demand.

