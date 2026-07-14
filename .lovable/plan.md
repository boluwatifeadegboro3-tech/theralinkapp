## Fixes for therapist onboarding review & submit

**1. `fe.trim is not a function` on Submit (image 2)**

Root cause: `handleSubmit` (and `autosave`) in `src/pages/TherapistOnboarding.tsx` call `.trim()` on ~30 fields. Some of those fields are hydrated from `profiles` (e.g. `insurance_accepted`, `office_address`, `cultural_expertise`, `avg_response_time`, `welcome_message`, etc.). If a hydrated column ever comes back as a non-string (null coerced by a set, a number, or an object), the minified variable `fe.trim()` throws and the submit aborts with the toast the user saw.

Fix: add a small helper at the top of the component

```ts
const s = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v));
const t = (v: unknown) => s(v).trim();
```

Replace every `<field>.trim()` inside `autosave` and `handleSubmit` with `t(<field>)`. This makes both the Submit for review click and the silent autosave crash-proof, so **Continue / Skip for now / Submit for review** all work regardless of hydration shape. Also wrap the whole body of `autosave` in a top-level `try/catch` so a future edge case never blocks navigation on Continue.

**2. Continue / Skip for now not working properly**

Same root cause as #1: `handleContinue` awaits `autosave`, and if `.trim()` throws inside `autosave` before the `try` around `supabase.update`, the promise rejects and the step never advances. After the helper swap plus the outer try/catch in `autosave`, both `handleContinue` and `handleSkip` (already synchronous) advance the step reliably.

**3. Shrink the milestone progress bar (image 1)**

In the persistent milestone header (`src/pages/TherapistOnboarding.tsx` around line 483), the 9-segment bar (`grid grid-cols-9 gap-1.5` with `h-1.5` dashes) currently spans the full card width, which on a 393px viewport reads as oversized dashes that dominate the top of the screen.

Fix: constrain the bar and slim the dashes.
- Wrap the grid in `max-w-[260px] mx-auto`
- Change `gap-1.5` → `gap-1`
- Change `h-1.5` → `h-1`
- Give the meta line below `mt-2` for breathing room

Result: a compact, centered progress indicator that clearly reads as 9 steps without pushing the layout.

**4. "Only therapists can rotate invite links" (image 2 popup)**

The RPCs `get_or_create_invite_token` and `rotate_invite_token` in `supabase/migrations/20260714014205_…sql` gate on `has_role(uid, 'therapist')`. A user going through therapist onboarding does not yet hold the `therapist` role in `user_roles` (that's granted on approval), so both RPCs raise. Yet the invite link card is shown inside the therapist console for anyone with `intent_role='therapist'`.

Fix (single new migration): `CREATE OR REPLACE` both functions so the check becomes

```
IF NOT (
  public.has_role(v_uid, 'therapist')
  OR EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = v_uid AND intent_role = 'therapist'
  )
) THEN RAISE EXCEPTION …
```

Re-`GRANT EXECUTE … TO authenticated`. No schema changes, no RLS changes, no other callers touched.

### Scope / out of scope

- Only `src/pages/TherapistOnboarding.tsx` is edited on the client.
- One new SQL migration updates the two invite-token RPCs.
- No changes to auth flow, `AuthenticatedRedirect`, `TherapistInviteLinkCard`, or any other page.
