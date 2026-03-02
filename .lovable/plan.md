## Update Therapist Plan Features & Descriptions

### What Changes

Three files need updating to match the new plan structure:

**1. `src/lib/therapistSubscription.ts**` — Update `THERAPIST_TIERS` with new feature lists and bump Pro client limit to `Infinity`:


| Tier             | Client Limit | Features                                                                                                                                                     |
| ---------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Free             | 3            | 3 clients, Basic mood tracking, secure messaging                                                                                                             |
| Starter (£29/mo) | 10           | 10 clients, Session notes, AI session prep, Basic analytics, secure messaging                                                                                |
| Pro (£79/mo)     | Unlimited    | Unlimited clients, Built-In Appointment Scheduling, Secure messaging, AI session summaries, Progress reports, Featured therapist profile, Advanced analytics |


**2. `src/components/therapist/TherapistSubscriptionCard.tsx**` — Add a **Free plan column** so the pricing display shows all 3 plans side by side (Free | Starter | Pro) with the correct feature lists. Currently shows only Starter + Pro. Adjust grid to `md:grid-cols-3`.

**3. `src/components/therapist/TherapistUpgradeModal.tsx**` — Add the **Free plan** as a visible reference column in the modal so users can compare what they currently get vs what they'd gain. Same 3-column layout inside the dialog (widen dialog to `max-w-3xl`).

### Technical Notes

- `clientLimit` for Pro tier changes from `50` to `Infinity` in `THERAPIST_TIERS`. The `check-therapist-subscription` edge function already has `enterprise: 999999` as a fallback; the `pro` tier will now use `Infinity` in the frontend config and the display will show "Unlimited" rather than a number.
- No database or Stripe changes needed — prices and product IDs stay the same.
- The `SubscriptionStatusBanner` shows client count as `x / Infinity` for Pro — this will be handled by adding a display helper: if `clientLimit === Infinity` show "Unlimited".

### Files Changed


| File                                                     | Change                                                              |
| -------------------------------------------------------- | ------------------------------------------------------------------- |
| `src/lib/therapistSubscription.ts`                       | Update feature lists for all tiers, set Pro clientLimit to Infinity |
| `src/components/therapist/TherapistSubscriptionCard.tsx` | Add Free plan column, 3-column grid, show "Unlimited" for pro limit |
| `src/components/therapist/TherapistUpgradeModal.tsx`     | Add Free plan column for comparison, widen dialog                   |
| `src/components/therapist/SubscriptionStatusBanner.tsx`  | Handle Infinity clientLimit display                                 |
