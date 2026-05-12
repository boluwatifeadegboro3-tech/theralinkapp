## Goal
After a user creates an account, take them directly into the app — no "check your inbox" screen, no email confirmation step.

## Changes

1. **Enable auto-confirm on signup** (backend auth setting)
   - Turn on `auto_confirm_email` so new accounts are immediately active without an email click.
   - No verification email is required to sign in.

2. **Simplify `src/pages/Auth.tsx` signup success path**
   - Remove the "signup completed, check email" toast/branch.
   - On successful `signUp`, treat the returned session as logged-in and route the user straight to the post-auth destination (existing `resolvePostAuthRoute` / `/role-select` for new accounts, or stored redirect).
   - Keep the existing error handling (invalid email, password mismatch, email in use, generic).

## Out of scope
- No changes to login, password reset, magic link, or branded email templates.
- No changes to RLS, profiles, welcome email, or other edge functions.
- i18n keys for the (now unused) `checkInbox` block can stay; safe to leave for later cleanup.

## Acceptance
- Submitting the signup form with a valid email + password creates the account and lands the user in the app (role-select / dashboard) on the same click — no inbox screen, no confirmation email gate.
