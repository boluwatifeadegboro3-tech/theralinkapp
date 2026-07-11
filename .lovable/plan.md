# Google Calendar + Zoom integrations for therapists

Both integrations require **per-therapist OAuth** (each therapist connects their own account). This is the standard approach.

## What you'll need to provide (one-time setup)

**Google Cloud Console** → create an OAuth 2.0 Client (Web application):
- `GOOGLE_OAUTH_CLIENT_ID`
- `GOOGLE_OAUTH_CLIENT_SECRET`
- Authorized redirect URI: `https://theralinkapp.me/integrations/google/callback`
- Enable Google Calendar API + scope `https://www.googleapis.com/auth/calendar.events`

**Zoom Marketplace** → create a User-managed OAuth app:
- `ZOOM_OAUTH_CLIENT_ID`
- `ZOOM_OAUTH_CLIENT_SECRET`
- Redirect URI: `https://theralinkapp.me/integrations/zoom/callback`
- Scopes: `meeting:write`, `user:read`

I'll request these via `add_secret` when we hit that step.

## Build plan

### 1. Database
Migration adds `therapist_oauth_connections`:
- `id`, `therapist_user_id`, `provider` ('google' | 'zoom'), `access_token`, `refresh_token`, `expires_at`, `scope`, `account_email`, `created_at`, `updated_at`
- Unique on (therapist_user_id, provider)
- RLS: therapist reads/deletes only own rows; edge functions (service role) write
- GRANTs for authenticated + service_role

### 2. Edge functions (4)
- `oauth-google-start` — returns Google consent URL with state (signed with user id)
- `oauth-google-callback` — exchanges code, stores tokens, redirects back to /therapist?tab=settings
- `oauth-zoom-start` / `oauth-zoom-callback` — same shape for Zoom
- Shared helper: refresh-token flow when `expires_at` is near

Callback pages: two thin React routes (`/integrations/google/callback`, `/integrations/zoom/callback`) that POST the `code`+`state` to the callback function, then redirect.

### 3. UI — rewrite `TherapistIntegrationsCard`
- Fetches connection status per provider
- Each row shows: **Connect** button OR **Connected as {email}** + **Disconnect**
- Stripe row stays as-is (already Connected)

### 4. Usage hooks (light, non-blocking)
- Zoom: when a therapist creates a video session and Zoom is connected, call `POST /users/me/meetings` and store `join_url` on the session row
- Google Calendar: when a session is booked/updated/cancelled, upsert/delete a Calendar event on the therapist's primary calendar

Both are best-effort: if the token refresh fails, we silently skip and surface a "Reconnect Google/Zoom" banner in settings.

## Order of execution
1. Migration + `TherapistIntegrationsCard` skeleton with disabled buttons
2. Google: secrets → start/callback functions → callback route → wire button → test
3. Zoom: same sequence
4. Session-side hooks (Zoom meeting creation + Calendar event sync)

Steps 2–3 need your OAuth credentials before I can test end-to-end. Steps 1 and 4 I can do independently.

Approve and I'll start with step 1, then ask you for the Google credentials.
