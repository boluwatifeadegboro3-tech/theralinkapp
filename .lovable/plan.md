## Why this happened

Auth logs show patienceegbeyon@gmail.com signed up successfully at 19:32:17 (confirmation email sent ✅), then re-clicked "Sign up" 7 times in 3 minutes. Lovable Cloud's default shared auth SMTP enforces:
- 8–60s cooldown between resends to the same address
- A small per-hour cap on confirmation emails for the whole project (default ≈3–4/hr)

Once tripped, no signup confirmations are sent for ~1 hour for anyone — bad for launch.

The Lovable Emails domain `notify.theralinkapp.me` is already added but its DNS is still **pending**. Once verified, auth emails route through `info@theralinkapp.me` with much higher limits and proper deliverability.

## Plan

### 1. Activate branded auth emails (custom domain path)
- Confirm domain status (`notify.theralinkapp.me`, currently awaiting DNS).
- Scaffold/refresh Lovable auth email templates so they enqueue through the project's email queue (gives proper retry handling + much higher rate limit ceiling).
- Apply TheraLink brand styling: Forest Green primary `hsl(152 45% 38%)`, 0.75rem radius, white body, TheraLink logo from `public/`, copy in clinical plain English ("Confirm your email to start your TheraLink account").
- Templates touched: `signup`, `recovery`, `magic-link`, `email-change` (the four the user is most likely to receive). `invite` and `reauthentication` get the same shell styling.
- Deploy `auth-email-hook`.
- The user must finish DNS verification in **Cloud → Emails** for sends to actually use the new sender. Until then, default Lovable templates continue (still subject to default limits) — so step 2 is what protects users today.

### 2. Add UX guardrails to the signup form (`src/pages/Auth.tsx`)
Frontend-only changes; no auth logic changes:

- **After successful signup**: stop redirecting to `/role-select` immediately. Show an inline "Check your inbox" success state that:
  - Displays the email address used
  - Tells them to check spam/promotions
  - Has a "Resend confirmation email" button (disabled with a 60s countdown)
  - Has a "Use a different email" link that resets the form
  - Has a "Continue to sign in" button (since the account exists)
- **Resend handler**: calls `supabase.auth.resend({ type: 'signup', email })`. Catches the `over_email_send_rate_limit` / `For security purposes…` errors and shows a friendly message: "Too many requests — please wait a moment, or check your spam folder for the original email. If it never arrives, contact info@theralinkapp.me."
- **Error mapping on signup submit**: detect `over_email_send_rate_limit` and `For security purposes, you can only request this after Xs` from the Supabase error, and render the same friendly message + the success state (since the account itself was created on the first attempt).
- **Submit-button guard**: after the first submit, disable the signup button for 30s regardless of result, to physically prevent the rapid-retry pattern that caused this incident.

### 3. Recovery for the affected user
No code action needed. Tell patienceegbeyon@gmail.com to:
- Check spam/promotions for the email sent at 19:32 UTC
- Wait ~1 hour, then click "Resend" once
- Or contact info@theralinkapp.me to be manually confirmed

## Out of scope
- No changes to `signUp` in `src/lib/auth.tsx`
- No changes to RLS, profiles, or `send-welcome-email`
- No marketing/transactional email templates
- Not disabling email confirmation (that would weaken security)

## Files touched
- `src/pages/Auth.tsx` — post-signup success state, resend button + cooldown, error mapping, 30s submit guard
- `src/i18n/locales/en/auth.json` — new strings: `signup.checkInbox.title/description/resend/resending/cooldown/different/continueLogin`, `errors.rateLimited`, `errors.cooldown`
- (After DNS verifies) `supabase/functions/_shared/email-templates/*.tsx` — TheraLink branded templates
- `supabase/functions/auth-email-hook/index.ts` — re-scaffold to queue-based version if needed, then deploy

## Acceptance
- Submitting signup once shows an inbox-confirmation panel instead of bouncing through `/role-select`
- The signup button is disabled for 30s after submit
- Hitting `over_email_send_rate_limit` no longer dumps a generic error — it shows a clear message + working "Resend in Xs" countdown
- Once `notify.theralinkapp.me` DNS verifies, new signups receive a TheraLink-branded confirmation email from the project's domain