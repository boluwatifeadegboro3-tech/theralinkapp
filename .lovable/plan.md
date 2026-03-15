
## Two changes needed

### Problem 1 — No prominent therapist console entry on Dashboard
Approved therapists see the same dashboard as regular users. The Console dropdown in the header is subtle and easy to miss. There is **no banner or card** on the dashboard body telling a therapist they have a console ready.

**Fix:** Create a `TherapistConsoleBanner` component that renders a prominent, dismissible call-to-action card at the top of the dashboard body — directly below `RiskFlagWarning` — for users whose `userRole === 'therapist'`. It should:
- Show a highlighted card with a Stethoscope icon, "Your Therapist Console is Ready" heading, and a prominent "Open Therapist Console →" button linking to `/therapist`
- Be dismissed once per session (localStorage key `therapist_console_banner_dismissed`) so it doesn't permanently block the dashboard
- Also appear in the mobile bottom nav (already handles this via `portalItem` — no change needed there)

### Problem 2 — Approval email "Go to Therapist Portal" button
The email at `supabase/functions/send-credential-notification/index.ts` line 102 links to `https://theralinkapp.lovable.app/therapist`. This works in production. However the button text says "Go to Therapist Portal" while the dashboard/app says "Open Therapist Console" — inconsistent language. More importantly, the approved card in `BecomeTherapist.tsx` already has a working `navigate('/therapist')` button.

The user says "the open therapist console should be working in the approval letter" — meaning the **email button CTA** should route correctly. The URL is already correct (`/therapist`). The fix is to make the email button text consistent ("Open Your Therapist Console") and add a fallback URL that includes a UTM param so it's clearly traceable.

Additionally, update the approval email HTML to include a more prominent, styled CTA section that matches the in-app approval card feel.

---

### Files to edit

| File | Change |
|---|---|
| `src/components/dashboard/TherapistConsoleBanner.tsx` | **Create** — prominent dashboard banner for approved therapists |
| `src/pages/Dashboard.tsx` | Import and render `TherapistConsoleBanner` just below `RiskFlagWarning`, gated on `userRole === 'therapist'` |
| `supabase/functions/send-credential-notification/index.ts` | Update approval email CTA text + add cleaner styled button block, keep URL pointing to `/therapist` |

---

### TherapistConsoleBanner detail

```
┌─────────────────────────────────────────────────────────┐
│ 🩺  Your Therapist Console is ready                      │
│     Manage clients, prepare sessions, and track          │
│     progress — all in one place.                         │
│                                    [Open Console →]  [×] │
└─────────────────────────────────────────────────────────┘
```

- Uses `border-primary/30 bg-primary/5` styling to stand out without being alarming
- `[×]` dismiss button sets `localStorage.therapistConsoleBannerDismissed = true`
- On mobile it renders as a full-width card above the main content
- Only shown when `userRole === 'therapist'` (not moderator, not admin — they already have clear access patterns)
