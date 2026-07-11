## Plan

1. **Fix the blank “Explore TheraLink while you wait” path**
   - Update every therapist waiting-screen button to set client-preview mode before routing.
   - Specifically fix the submitted-success screen that still routes to `/dashboard` without preview mode.
   - Make the dashboard fallback show a real loading/redirect state instead of a blank white frame if therapist routing is still resolving.

2. **Fix welcome emails not sending**
   - Replace the direct legacy welcome-email sender with the project’s verified app-email pipeline.
   - Add/register a proper welcome email template so welcome emails are logged, queued, retried, and visible in email monitoring.
   - Wire therapist signup to send the welcome email through that reliable queue.

3. **Fix admin application notifications reliably**
   - Keep the existing admin application email path, but make the signup flow surface/log backend email failures instead of silently swallowing them.
   - Keep the in-app admin notification as backup so admins are notified even if an inbox filters the email.

4. **Deploy and verify**
   - Deploy the changed email functions.
   - Verify the email domain/queue remains healthy and confirm a recent send is recorded.
   - Verify the therapist Explore button lands on a populated client dashboard instead of a blank page.

## Technical notes

- The email domain is already verified and the live queue is healthy; recent admin application emails show as `sent`, but the welcome email path is not logged because it bypasses the app-email queue.
- One Explore button was fixed previously, but the submitted-success button in the therapist signup page still navigates to `/dashboard` without the preview flag, which triggers the blank therapist guard.