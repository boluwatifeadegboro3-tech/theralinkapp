

# Plan: Spiral Scrollability, Trial Removal, Referral Update, Enterprise Fix, and Subscription Benefits

This plan covers 5 distinct changes across the app.

---

## 1. Make Everything in "I'm Spiraling" Scrollable

**Problem**: Only the `ai-analysis` phase has special overflow handling. Other phases may clip content on smaller screens.

**Fix**: Change the phase wrapper in `SpiralSessionModal.tsx` so ALL phases get `overflow-y-auto`, while `ai-analysis` keeps its special `overflow-hidden flex flex-col` layout for the chat interface.

**File**: `src/components/emergency/spiral-v2/SpiralSessionModal.tsx`
- The current conditional on line 274 already handles `ai-analysis` separately -- just ensure the default branch uses `overflow-y-auto` (it already does, but we'll also add padding-bottom for scroll comfort on all non-chat phases).

---

## 2. Remove 7-Day Free Trial for New Users

**Problem**: New users automatically get 7 days of free premium via the `handle_new_user()` database trigger.

**Fix**:
- **Database migration**: Alter the `handle_new_user()` function to remove the `INSERT INTO referral_rewards` block that grants the free trial.
- **Frontend cleanup**: In `useSubscription.ts`, remove the trial-specific queries (`referral_rewards` where `reward_type = 'free_trial'`) and the `isOnTrial`/`trialDaysRemaining`/`trialExpiresAt` state fields. Simplify to only check for Stripe subscriptions and referral bonuses.
- **Remove TrialBanner and TrialExpiredModal**: These components become unnecessary. Remove exports from `src/components/subscription/index.ts` and remove any usage across the app.

---

## 3. Change Referral Reward from 7 Days to 2 Days (Both Users)

**Problem**: Currently both referrer and referred get 7 days of premium.

**Fix**:
- **Edge function**: In `supabase/functions/track-referral/index.ts`, change `rewardDays` from `7` to `2` on line 121.
- **ReferralCard.tsx**: Update share text from "7 days of premium free" to "2 days of premium free".
- **Subscription locale files**: Update referral description text in `en/subscription.json` and `fr/subscription.json`.

---

## 4. Fix Enterprise Invite Code "Invalid" Error

**Problem**: The `org_invite_codes` table has RLS policies that only allow app admins and org admins to access it. Regular authenticated users trying to JOIN with a code cannot even SELECT the row, so the query returns null and throws "Invalid invite code."

**Fix**: Add a new RLS policy allowing any authenticated user to SELECT from `org_invite_codes` (they need to read the code to validate it when joining).

**Database migration**:
```sql
CREATE POLICY "Authenticated users can read invite codes"
ON public.org_invite_codes FOR SELECT
USING (auth.uid() IS NOT NULL);
```

This is safe because:
- Codes are short-lived and single/limited-use
- Knowing a code only lets you join (which has seat-limit checks)
- The code itself acts as the authorization token

---

## 5. Update Subscription Benefits to Be More Enticing

**Problem**: Current premium feature list is functional but not emotionally compelling for a mental health app.

**Fix**: Update `src/lib/subscription.ts` premium features list and `src/i18n/locales/en/subscription.json` to use more benefit-oriented language:

Current features like "Unlimited AI coaching with memory" become more enticing:
- "Unlimited Thera sessions -- your AI companion remembers you"
- "Instant Spiral Interruption -- anytime, unlimited"
- "Calm-Now on demand -- no daily limits"
- "Personalised regulation -- adapts to what works for you"
- "Night-time support -- always available when you need it"
- "1-on-1 human coaching access"
- "Priority support & early access to new features"

Also update the free tier feature names to feel less restrictive and more like a starting point.

---

## Technical Summary of Files Changed

| File | Change |
|------|--------|
| `src/components/emergency/spiral-v2/SpiralSessionModal.tsx` | Add bottom padding to scrollable phases |
| Database migration (new) | Remove free trial from `handle_new_user()`, add invite code SELECT policy |
| `src/hooks/useSubscription.ts` | Remove trial logic |
| `src/components/subscription/index.ts` | Remove TrialBanner/TrialExpiredModal exports |
| `supabase/functions/track-referral/index.ts` | Change reward from 7 to 2 days |
| `src/components/referral/ReferralCard.tsx` | Update share text to 2 days |
| `src/lib/subscription.ts` | Rewrite feature lists to be more enticing |
| `src/i18n/locales/en/subscription.json` | Update feature text |
| `src/i18n/locales/fr/subscription.json` | Update feature text (French) |

