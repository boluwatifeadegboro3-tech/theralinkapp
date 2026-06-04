## Plan

### 1. Prevent dashboard flash after therapist signup
- **`src/components/landing/editorial/EditorialHero.tsx`**: on "I'm a therapist →" click, set `localStorage.setItem('theralink_role_intent', 'therapist')` before navigating. Clear it on the "I need support" click.
- **`src/lib/auth.tsx`** (or wherever post-auth routing lives): when role intent is `therapist` and the profile/role hasn't loaded yet, hold the redirect until the `therapist_applications` lookup resolves, then route to `/therapist-intake` / `/therapist-pending` / `/therapist`.
- **`src/pages/Dashboard.tsx`**: early-return `null` if `localStorage.theralink_role_intent === 'therapist'` and the user has no therapist role yet. Eliminates the one-frame dashboard flash.
- Clear `theralink_role_intent` once the therapist is successfully routed or on sign-out.

### 2. Rename CTA on `/therapist-pending`
- **`src/pages/TherapistPending.tsx`**: change the primary button label from "Use Theralink while you wait" to **"Explore TheraLink while you wait"**.

### Out of scope
No changes to intake form, styling, or backend.
