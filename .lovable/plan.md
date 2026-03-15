
## Root cause

In `MessageNotificationBell.tsx`, the `getRoute` function has:
```ts
case 'therapist_client': return '/therapist-client';
```

But **`/therapist-client` is not a registered route in the app**. The actual routes are:
- `/therapist` — the therapist's console
- `/my-therapist` — the client's therapist view

So every click on a `therapist_client` (new message) notification 404s.

Additionally, the notification bell has no awareness of the user's role, so it can't route therapists to `/therapist` and clients to `/my-therapist`.

## Fix — two parts

### Part 1: Use role-aware routing in `MessageNotificationBell.tsx`

The component already has access to `useAuth()`. Add `userRole` from the hook and update `getRoute` (or inline the logic in `handleNotificationClick`) to use it:

| Notification type | Therapist goes to | Client goes to |
|---|---|---|
| `therapist_client` | `/therapist` | `/my-therapist` |
| `session_request` | `/therapist` | `/therapist` (already correct) |
| `session_response` | `/my-therapist` | `/my-therapist` (already correct) |
| `new_assignment` | `/my-therapist` | `/my-therapist` (already correct) |
| `risk_flag` | `/therapist` | `/therapist` (already correct) |
| `accepted_invite` | `/therapist` | `/therapist` (already correct) |
| `daily_quote` | `/dashboard` | `/dashboard` (already correct) |

The only broken case causing 404s is `therapist_client` → `/therapist-client` (doesn't exist).

### Part 2: Add `accepted_invite` to the switch (currently falls to default `/dashboard`)

The `accepted_invite` type is shown in `NOTIFICATION_META` but missing from the `getRoute` switch — it falls to `/dashboard` instead of `/therapist`. Add it.

## Only file changed

`src/components/notifications/MessageNotificationBell.tsx`

**Specific change:**
1. Import `useAuth` at the top
2. Get `userRole` from `useAuth()` inside the component
3. Convert `getRoute` from a pure function to take `(type, userRole)` params (or inline it in `handleNotificationClick`)
4. Fix `therapist_client` case: `return userRole === 'therapist' ? '/therapist' : '/my-therapist'`
5. Add `accepted_invite` case: `return '/therapist'`
6. Remove the now-invalid `/therapist-client` value entirely
