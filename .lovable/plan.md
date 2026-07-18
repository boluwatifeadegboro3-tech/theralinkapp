## What's actually happening

Two confirmed backend issues explain "most buttons hang / some open, some don't":

**1. Client invitations query returns 403 for every signed-in user**

Network log:
```
GET /rest/v1/client_invitations?... → 403
{"message":"permission denied for table users"}
```

The RLS policy `"Invited users can view their invitations"` runs `SELECT email FROM auth.users WHERE id = auth.uid()`, but the `authenticated` role has no grant on `auth.users`. Every dashboard load fires this query, so any surface that awaits it (invitations widget, therapist card, and anything wrapped in the same query batch) stalls.

**2. Edge functions fail auth under the new asymmetric signing keys**

Confirmed live:
- `track-activity` → `{"ok":true,"skipped":"invalid_token"}`
- `check-subscription` → `Auth failed - returning free tier - Auth session missing!`
- Earlier `generate-weekly-discoveries` → `401 Invalid token` (already fixed by switching to `getClaims`).

~40 other edge functions still call `supabase.auth.getUser()` the old way. Under the new signing keys they either return 401 or silently degrade, so features that depend on them (focus plan, session prep, spiral chat, support chat, checkout, delete account, oauth callbacks, etc.) hang or misbehave.

## Fix

### A. Repair `client_invitations` RLS (one migration)

- Drop the `"Invited users can view their invitations"` policy that reads `auth.users`.
- Replace with a policy that only checks `invited_user_id = auth.uid()` (populated on signup by `attach_pending_invite_after_signup`), which needs no `auth.users` read.
- For the pre-signup email-match path, keep using the existing `SECURITY DEFINER` RPC `verify_client_invitation(token)` — the UI already calls it and it bypasses RLS safely.

### B. Migrate every edge function from `auth.getUser()` → `auth.getClaims(token)`

Standard swap used already in `generate-weekly-discoveries` and `check-therapist-subscription`:

```ts
const token = req.headers.get("Authorization")?.replace("Bearer ", "");
const { data: claims, error } = await supabase.auth.getClaims(token);
const userId = claims?.claims?.sub;
const email  = claims?.claims?.email;
```

Apply to every file listed by `rg -l "auth.getUser" supabase/functions/` (~40 functions), preserving each function's existing error/CORS behaviour. No business-logic changes.

### C. Verify

1. Reload dashboard → confirm the `client_invitations` request returns 200.
2. Hit `track-activity`, `check-subscription`, `generate-focus-plan`, `support-chat`, `spiral-chat` from the UI → confirm 200 and correct `userId` in edge logs.
3. Manually click through the buttons the user reported (Today's Focus, Thera, Timeline, Reflect, Therapist tab) and watch the network panel for 4xx/5xx.

## Out of scope

- No UI redesign, no new features, no changes to focus plan / pulse / intelligence logic.
- No touching `src/integrations/supabase/client.ts`, auth config, or signing-key settings.