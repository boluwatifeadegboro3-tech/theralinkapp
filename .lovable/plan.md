
## The problem
When an admin approves a therapist application from the Admin Panel → Applications tab (`TherapistApplicationsTab.tsx`), the `handleApprove` function updates the application status and grants the `therapist` role — but **never sends an email**. The congratulations email code exists in a separate, disconnected hook (`useTherapistCredentials.ts`) for an older credentials system that isn't used in the main application flow.

## What to fix

### 1. Wire the approval email into `TherapistApplicationsTab.tsx`
In the `handleApprove` function, after successfully granting the therapist role, invoke `send-credential-notification` with `type: 'credential_approved'` and `therapistId: application.user_id`.

Similarly, wire the rejection email into `handleReject` after the status update, invoking `send-credential-notification` with `type: 'credential_rejected'`, the `therapistId`, and the `rejectionReason`.

### 2. Update the approval email CTA URL to the custom domain
The current email hardcodes `theralinkapp.lovable.app`. Update it to use `theralinkapp.me` (the custom domain now live).

### 3. Update the rejection email CTA URL
Same — point it to `https://theralinkapp.me/become-therapist` so rejected applicants can reapply directly.

### Files to change
- `src/components/admin/TherapistApplicationsTab.tsx` — add `send-credential-notification` calls in `handleApprove` and `handleReject`
- `supabase/functions/send-credential-notification/index.ts` — update hardcoded URLs from `theralinkapp.lovable.app` to `theralinkapp.me`

No schema or edge function logic changes needed — the email infrastructure is already working correctly.
