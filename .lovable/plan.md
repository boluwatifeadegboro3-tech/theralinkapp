# Fix therapist application flow issues

## 1. White dashboard after "Explore TheraLink while you wait"

**Root cause:** When a therapist applicant clicks Explore, they navigate to `/dashboard`. The Dashboard guard at `src/pages/Dashboard.tsx` (lines 164–173) blocks render when `intent_role === 'therapist'` unless the preview flag is set. The button never sets it, so the page shows the blank `route-frame` div forever with no redirect.

**Fix:** In both places the Explore button lives — `src/pages/TherapistPending.tsx` (line ~125) and `src/components/therapist/onboarding/SubmittedScreen.tsx` (line ~55) — before navigating to `/dashboard`:
- `sessionStorage.setItem('therapist_preview_client', '1')`
- `navigate('/dashboard?as=client')`

This activates the existing preview mode already handled inside Dashboard, so the applicant can browse the app as a client until approval. Change label wording untouched.

## 2. Admin not receiving the therapist application email

**Investigation:** `email_send_log` shows the last several `therapist-application-submitted` emails to both admins (juwonloadelere@gmail.com, boluwatifeadegboro3@gmail.com) reached `status = sent` on 2026‑07‑11, 2026‑07‑09 and 2026‑07‑08. The domain `notify.theralinkapp.me` is verified and the queue is healthy. Sending is working — the messages are being accepted by the provider. Admins likely have them in Gmail Spam / Promotions.

**Code fix (defense in depth):** so admins never miss a submission even if email is filtered, add an in‑app notification for each admin when a new application is submitted. In `supabase/functions/notify-admins-therapist-application/index.ts`, alongside the existing per‑admin email invocation, insert a row into the existing `notifications` table for each admin user id:
- `type: 'therapist_application'`
- `title: 'New therapist application'`
- `body: '<applicantName> submitted an application for review.'`
- `link: '/admin'`
- `user_id: <admin.user_id>`

Return `sent`, `failed`, and `notified` counts.

**No changes** to the email template, provider, or the queue.

## User-facing note

I'll also mention that admins should whitelist `@notify.theralinkapp.me` in Gmail and check Spam once — recent sends are delivered successfully per the send log.

## Files touched

- `src/pages/TherapistPending.tsx` — set preview flag + `?as=client` on Explore
- `src/components/therapist/onboarding/SubmittedScreen.tsx` — same
- `supabase/functions/notify-admins-therapist-application/index.ts` — also create in‑app notifications; redeploy
