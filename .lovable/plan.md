

# Send Test Re-engagement Email

## What needs to happen

1. **Revert the sender address** back to the verified domain in `supabase/functions/send-reengagement-email/index.ts`:
   - Change `from: "Thera <onboarding@resend.dev>"` back to `from: "Thera <hello@theralinkapp.com>"`

2. **Deploy and invoke** the edge function to send the test email to `boluwatifeadegboro3@gmail.com`
   - The user's profile was already set to appear inactive (3 days ago), so the function should pick them up automatically

## Technical Details

### File Modified
- `supabase/functions/send-reengagement-email/index.ts` -- Revert sender to verified domain `hello@theralinkapp.com`

### No database changes needed

