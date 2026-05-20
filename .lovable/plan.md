# Fix: UK directories missing + test email not received

## What's going on

### 1. UK directories missing on the Find a Therapist page
The page you're on (`/therapists` → `TherapistMarketplace.tsx`) shows the empty state copy "*…explore the official UK directories below*", but the directories block is **not actually rendered on that page**. The BACP / UKCP / BABCP / HCPC list only exists on the separate `/find-support` page (`FindSupport.tsx`). So the copy promises something that isn't there.

### 2. Test email never arrived
The send did reach the queue, but it failed in the dispatcher with:

```
status: dlq
error_message: "Emails disabled for this project"
```

Root cause: the email sender domain `notify.theralinkapp.me` is still in **Pending** status — DNS verification hasn't completed yet. Until DNS is verified, **no** outbound email (test or cron) will be delivered, no matter how many times we trigger it. This is not a code bug, and re-deploying / re-invoking won't fix it.

## Plan

### A. Render UK directories on `/therapists`
- Extract the `DIRECTORIES` array + the "Other UK directories" section out of `FindSupport.tsx` into a small reusable component `src/components/findSupport/UKDirectoriesSection.tsx` (same styling: Cormorant Garamond headings, cream cards, sage borders, external-link icon, footnote about inviting them to Theralink).
- Use it in:
  - `src/pages/TherapistMarketplace.tsx` — rendered **below** `<TherapistDiscoveryPanel>` so the empty-state copy is honoured.
  - `src/pages/FindSupport.tsx` — replace the inline block with the new component (no visual change).
- No business-logic changes, purely presentational.

### B. Unblock the email
- I can't fix DNS from inside the app. You'll need to finish DNS setup so `notify.theralinkapp.me` flips from **Pending → Active**:
  1. Open **Cloud → Emails → Manage Domains** in your project.
  2. Either click **Verify Domain** (if NS records are already added at your registrar) or follow the setup dialog to add the NS records shown there to your domain registrar's DNS.
  3. Propagation can take a few minutes up to ~72h.
- Once the domain shows **Active**, I'll re-send the test to `boluwatifeadegboro3@gmail.com` with a fresh idempotency key. The therapist-discoverability-nudge cron will then start delivering automatically (no further code changes needed).

### Out of scope
- No changes to the email template, the cron, or the in-app banner — those are already correct; they're just blocked by DNS.
- No marketing/bulk send.

### Technical notes
- New file: `src/components/findSupport/UKDirectoriesSection.tsx` exporting `<UKDirectoriesSection />` with props for the theme tokens (forestDeep, sage, cream, ink, inkSoft) so both pages can pass their existing constants.
- `TherapistMarketplace.tsx`: import + render `<UKDirectoriesSection .../>` inside `<main>` after `<TherapistDiscoveryPanel>`, wrapped in `<section className="mt-16">`.
- `FindSupport.tsx`: delete lines ~416–468 and replace with the new component.
