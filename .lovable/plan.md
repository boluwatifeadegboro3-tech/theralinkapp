
## Send Welcome Email on Signup

### What
Create a branded "Welcome to Theralink" email that fires immediately when a new user signs up. It will follow the exact same Resend-based pattern used by the other email functions in this project.

### How

**1. New Edge Function: `supabase/functions/send-welcome-email/index.ts`**
- Uses Resend via `RESEND_API_KEY` (already configured)
- Sends from `Theralink <info@theralinkapp.me>` (matches existing emails)
- Accepts `{ email, nickname }` in the request body
- Branded HTML email with the Theralink logo, warm welcome message, and a CTA button linking to the app
- Auth handled via the Authorization header (same pattern as other functions)

**2. Trigger in `src/pages/Auth.tsx` (around line 208)**
After `track({ eventName: 'signup_completed' })` and before `navigate('/onboarding')`, invoke the welcome email as fire-and-forget:
```ts
supabase.functions.invoke('send-welcome-email', {
  body: { email, nickname: null }
}).catch(() => {});
```

### Email Content
- Subject: `Welcome to Theralink 🌿`
- Theralink logo at top
- Warm greeting: "You've taken the first step"
- Brief description of what Theralink offers
- CTA button: "Start your journey →" → `https://theralinkapp.lovable.app`
- Matches the purple brand colour (`#7c5cbf`) used in the re-engagement email

### Files Changed
| File | Change |
|---|---|
| `supabase/functions/send-welcome-email/index.ts` | New edge function |
| `src/pages/Auth.tsx` | Invoke welcome email after successful signup |
