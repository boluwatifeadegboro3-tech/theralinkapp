
## Root cause — role-blind routing on `session_request` and `risk_flag`

The `getRoute` function currently sends **all users** to `/therapist` for `session_request` and `risk_flag` notifications. But `/therapist` (line 97 in `Therapist.tsx`) immediately redirects non-therapist users back to `/dashboard`:

```ts
if (userRole !== 'therapist' && userRole !== 'admin') { navigate('/dashboard'); return; }
```

So a **client** clicking a `session_request` notification hits `/therapist`, gets bounced to `/dashboard`, and the SPA momentarily shows NotFound during the redirect — hence the 404 flash.

### Current broken routing

| Type | Client routed to | What happens |
|---|---|---|
| `session_request` | `/therapist` | redirected → /dashboard (404 flash) |
| `risk_flag` | `/therapist` | redirected → /dashboard (404 flash) |

### Fix — full role-aware routing in `getRoute`

Update every case to be safe for any role:

| Type | Therapist | Client |
|---|---|---|
| `session_request` | `/therapist` | `/my-therapist` |
| `session_response` | `/therapist` | `/my-therapist` |
| `risk_flag` | `/therapist` | `/dashboard` (clients can't see risk flags; safe fallback) |
| `new_assignment` | `/therapist` | `/my-therapist` |
| `accepted_invite` | `/therapist` | `/dashboard` (client shouldn't get this, safe fallback) |
| `daily_quote` | `/dashboard` | `/dashboard` |
| `therapist_client` | `/therapist` | `/my-therapist` (already done) |

**Only file changed:** `src/components/notifications/MessageNotificationBell.tsx`  
Specifically, update `getRoute` to pass `userRole` into every case so no notification ever routes a client to a therapist-only page.
