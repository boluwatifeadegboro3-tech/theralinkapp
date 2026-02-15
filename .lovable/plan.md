# Plan: Enterprise Layout Fix, Circle Waitlist Logic, Trial Cleanup, and Subscription Polish

## 1. Fix Enterprise Setup Layout (Contained in Card)

**Problem**: The Enterprise Setup page content spills outside its card container on mobile (visible in screenshot).

**Fix**: In `src/pages/EnterpriseSetup.tsx`, ensure the card and its content are properly contained within the `max-w-lg` wrapper, and add proper vertical centering so the card sits nicely within the viewport. Wrap the page in `min-h-screen flex items-center justify-center` styling and ensure padding is adequate on all sides.

---

## 2. Circle Waitlist: Only When ALL Circles in a Topic Are Full

**Problem**: Currently, individual circles show "Join Waitlist" when that single circle is full. The user wants the waitlist option to only appear when ALL circles under the same topic are full.

**Fix**:

- `**src/pages/Circles.tsx**`: Pass a new `isTopicFull` boolean to `CircleCard` based on whether all circles in that topic group are full. Modify `handleJoinCircle` so that when a circle is full but OTHER circles in the same topic still have spots, the user is NOT offered a waitlist -- they should join another available circle instead.
- `**src/components/circles/CircleCard.tsx**`: Add `isTopicFull` prop. Only show the "Join Waitlist" button when `isTopicFull` is true. When a single circle is full but the topic is not, show a disabled state or a message like "Full -- try another session" instead.
- When ALL circles in the topic are full, show the existing waitlist banner AND enable the "Join Waitlist" button on individual circles.

---

## 3. Remove ALL Remaining 7-Day Free Premium References

**Problem**: Previous changes removed the trial system but left "7 days" text in `Auth.tsx` referral section.

**Fix**:

- `**src/pages/Auth.tsx**`: Change line 210 from "7 days of premium access" to "2 days of premium access". Change line 539 badge from "+7 days free" to "+2 days free". Change line 552 from "7 days of premium free" to "2 days of premium free".
- `**src/components/subscription/index.ts**`: Keep TrialBanner/TrialExpiredModal exports as they are (already no-ops).

---

## 4. Simplify to Free, Premium and premium annual 

**Problem**: The code has 3 tiers (free, premium, premium_annual). User wants just Free and Premium.

**Fix**:

- `**src/lib/subscription.ts**`: Keep `premium_annual` in the tiers object but merge its feature display into the premium tier. The annual pricing is just a billing option for Premium, not a separate tier. Update the `premium_annual` features to mirror `premium` features (it's the same tier, different billing cycle).
- `**src/components/subscription/SubscriptionCard.tsx**`: Present annual as a pricing toggle on the Premium card, not as a separate tier card.

---

## 5. Make the App "Remember" and Be More Intelligent

This is already largely implemented through:

- Thera AI's session memory and context-aware greetings
- User behavioral patterns stored in profiles (hard_days, hard_time_of_day, best_days)
- Check-in history informing AI responses

No additional changes needed for this -- the existing system already provides personalized, context-aware interactions. The fixes above (proper waitlist logic, clean subscription tiers) will make the system feel more polished and intentional.

---

## Technical Summary


| File                                               | Change                                                  |
| -------------------------------------------------- | ------------------------------------------------------- |
| `src/pages/EnterpriseSetup.tsx`                    | Fix card container layout/centering                     |
| `src/pages/Circles.tsx`                            | Pass `isTopicFull` to CircleCard, adjust waitlist logic |
| `src/components/circles/CircleCard.tsx`            | Add `isTopicFull` prop, conditionally show waitlist     |
| `src/pages/Auth.tsx`                               | Change "7 days" to "2 days" in 3 places                 |
| `src/lib/subscription.ts`                          | Align premium_annual features with premium              |
| `src/components/subscription/SubscriptionCard.tsx` | Present annual as billing toggle, not separate tier     |
