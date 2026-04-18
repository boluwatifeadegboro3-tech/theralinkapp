
The user wants the TheraLink logo in the daily reminder email to be the plain logo (no black background) and resend the test email.

Looking at `send-test-reminder/index.ts`, the email currently uses:
`https://theralinkapp.lovable.app/theralink-logo.webp`

That URL is the bundled webp logo which has a dark/black background (as seen in the screenshot). I need a transparent/plain version.

Checking the project's public folder for available logo files. The `src/assets/theralink-logo.webp` is the same dark version. The user wants the plain logo without the black square background.

## Plan

1. Add a plain transparent logo to `public/` (e.g., `public/theralink-logo-plain.png`) — generate or use an existing plain version. Check if there's already a transparent logo asset in the project; if not, generate one with a transparent background.

2. Update both `send-test-reminder/index.ts` and `send-daily-reminder/index.ts` to reference the new plain logo URL: `https://theralinkapp.lovable.app/theralink-logo-plain.png`

3. Deploy both edge functions.

4. Resend the sample to `boluwatifeadegboro3@gmail.com` via the test function.

### Files to modify
- `public/theralink-logo-plain.png` (new — generated transparent logo)
- `supabase/functions/send-test-reminder/index.ts` (logo URL)
- `supabase/functions/send-daily-reminder/index.ts` (logo URL, for consistency in daily sends)
