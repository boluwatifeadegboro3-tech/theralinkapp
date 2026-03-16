## Root Cause

There are two distinct problems:

1. **Wrong `from` address** — The function currently sends from `onboarding@resend.dev` (Resend's sandbox sender). This is a test address that only works for sending to your own verified email. To send to any recipient (therapists), the `from` must be `info@theralinkapp.me`.
2. **Resend API key not scoped to `theralinkapp.me**` — The `RESEND_API_KEY` secret exists, but since the domain `theralinkapp.me` hasn't been set up in Resend with a verified sending domain, the API key is likely scoped to a different domain or the sandbox. Resend will reject any attempt to send `from: info@theralinkapp.me` unless that domain is verified in the Resend dashboard AND the API key has permission to send from it.

### What needs to happen

**Step 1 — Verify `theralinkapp.me` as a sending domain in Resend**

Go to [resend.com/domains](https://resend.com/domains), add `theralinkapp.me`, and add the DNS records it provides (SPF, DKIM, DMARC). These are separate from the custom domain DNS records already added for the site — they're specifically for email authentication.

**Step 2 — Create a new Resend API key scoped to `theralinkapp.me**`

In Resend → API Keys, create a new key with permission to send from `theralinkapp.me` specifically. Update the `RESEND_API_KEY` secret in the project with this new key.

**Step 3 — Fix the `from` address in the edge function**

Change line 14 in `send-credential-notification/index.ts`:

```
from: "Theralink <onboarding@resend.dev>"
```

→

```
from: "Theralink <info@theralinkapp.me>"
```

### Files to change

- `supabase/functions/send-credential-notification/index.ts` — update the `from` address to `info@theralinkapp.me`

### Action required from you (before the code change can work)

1. Go to your **Resend dashboard → Domains** → Add `theralinkapp.me` → Add the provided DNS records to your domain
2. Once verified, go to **Resend → API Keys** → create a key scoped to `theralinkapp.me`
3. Update the `RESEND_API_KEY` project secret with the new key

The code fix (changing `from`) is straightforward and I can do that now — but it won't work until the domain is verified in Resend and the API key is updated.

**I'll make the code fix now** so it's ready once you complete the Resend domain setup.