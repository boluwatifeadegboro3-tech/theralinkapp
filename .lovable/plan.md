
# Plan: Navigation Improvements, Subscription Page & Stripe Fixes

## Overview

This plan implements three key improvements:
1. **Add back buttons** to all sections for consistent navigation
2. **Create subscription management page** with usage statistics
3. **Fix Stripe checkout loading** with timeout handling and error states

---

## 1. Create Reusable BackButton Component

### New File: `src/components/ui/BackButton.tsx`

```typescript
// Reusable back button with consistent styling
// Props: to (destination), label (optional)
// Uses react-router-dom useNavigate for -1 fallback
```

**Features:**
- Takes optional `to` prop for explicit destination
- Falls back to `navigate(-1)` if no destination
- Consistent ghost button styling
- Mobile-responsive (icon only on small screens)

---

## 2. Improve DashboardHeader with Always-Visible Logout

### File: `src/components/dashboard/DashboardHeader.tsx`

**Changes:**
- Remove `hidden md:flex` from logout button
- Add subscription link to navigation
- Ensure logout is always accessible

```typescript
// Before
<Button className="hidden md:flex" ...>

// After  
<Button ...>
```

---

## 3. Create Subscription Management Page

### New File: `src/pages/Subscription.tsx`

A dedicated page showing:

**Current Status Section:**
- Subscription tier (Free/Premium)
- Trial status with days remaining
- Renewal date (for subscribers)

**Usage Statistics Section:**
- AI Chat: X/1 used today (free) or "Unlimited"
- Spiral Interruption: X/2 used today
- Calm-Now: X/2 used today
- Visual progress bars

**Upgrade Options:**
- Monthly plan card (£7.99)
- Annual plan card (£63.99 - 4 months free)
- Feature comparison table

**For Subscribers:**
- Manage Subscription button (Stripe portal)
- Cancel subscription option

### Route Addition: `src/App.tsx`

```typescript
const Subscription = lazy(() => import("./pages/Subscription"));
// Add route: { path: "/subscription", element: <Subscription /> }
```

---

## 4. Fix Stripe Checkout Loading Issues

### File: `src/hooks/useSubscription.ts`

**Add timeout handling:**

```typescript
const CHECKOUT_TIMEOUT = 30000; // 30 seconds

const createCheckout = useCallback(async (priceType) => {
  const newWindow = window.open('about:blank', '_blank');
  
  // Create abort controller for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, CHECKOUT_TIMEOUT);

  try {
    const { data, error } = await supabase.functions.invoke('create-checkout', {
      body: { priceType },
      headers: { Authorization: `Bearer ${session.access_token}` },
    });

    clearTimeout(timeoutId);

    if (error) {
      newWindow?.close();
      throw error;
    }
    
    if (data?.url && newWindow) {
      newWindow.location.href = data.url;
    }
    
    return { success: true };
  } catch (err) {
    clearTimeout(timeoutId);
    newWindow?.close();
    
    // Return structured error for UI handling
    return { 
      success: false, 
      error: err.name === 'AbortError' 
        ? 'Request timed out. Please try again.' 
        : err.message 
    };
  }
}, [session]);
```

### File: `src/components/subscription/SubscriptionCard.tsx`

**Improvements:**
- Add timeout state with user-friendly message
- Show "Taking longer than expected..." after 10 seconds
- Add retry button on timeout
- Better error messages with contact support option

```typescript
const [timeoutWarning, setTimeoutWarning] = useState(false);

// Show warning after 10 seconds of loading
useEffect(() => {
  if (checkoutLoading) {
    const timer = setTimeout(() => setTimeoutWarning(true), 10000);
    return () => clearTimeout(timer);
  }
  setTimeoutWarning(false);
}, [checkoutLoading]);
```

---

## 5. Update Edge Function Prices

### File: `supabase/functions/create-checkout/index.ts`

Update price IDs to match new £7.99/£63.99 pricing:

```typescript
const PRICES = {
  monthly: "price_XXXXX",  // £7.99/month
  annual: "price_XXXXX",   // £63.99/year
};
```

*Note: Will need to create new prices in Stripe if they don't exist*

---

## 6. Add Back Buttons to All Pages

### Pages requiring back button additions:

| Page | Current State | Target |
|------|---------------|--------|
| `Profile.tsx` | Has back to dashboard | ✓ Keep |
| `CheckIn.tsx` | Logo links to dashboard | Add explicit back |
| `GetHelp.tsx` | Has back button | ✓ Keep |
| `Tracks.tsx` | TracksHeader has link | ✓ Keep |
| `Circles.tsx` | Needs back button | Add |
| `SkillLibrary.tsx` | Needs back button | Add |
| `Assessment.tsx` | Needs back button | Add |
| `SupportChat.tsx` | Needs back button | Add |
| `Therapist.tsx` | Needs back button | Add |
| `Enterprise.tsx` | Needs back button | Add |
| `Moderator.tsx` | Needs back button | Add |
| `Admin.tsx` | Needs back button | Add |

---

## Files Summary

### Files to Create

| File | Purpose |
|------|---------|
| `src/components/ui/BackButton.tsx` | Reusable back navigation |
| `src/pages/Subscription.tsx` | Subscription management page |

### Files to Modify

| File | Changes |
|------|---------|
| `src/App.tsx` | Add `/subscription` route |
| `src/hooks/useSubscription.ts` | Add timeout handling |
| `src/components/subscription/SubscriptionCard.tsx` | Better loading/error states |
| `src/components/dashboard/DashboardHeader.tsx` | Always-visible logout |
| `src/components/dashboard/DashboardNav.tsx` | Add subscription link |
| `supabase/functions/create-checkout/index.ts` | Update price IDs |
| Multiple page files | Add BackButton component |

---

## User Experience

### Navigation Flow
1. User can always go back from any page
2. Logout button visible on all screen sizes
3. Clear path to subscription management

### Subscription Page Flow
1. User clicks "Subscription" in nav or profile
2. Sees current status and usage statistics
3. Can upgrade (shows plans) or manage (Stripe portal)
4. Clear feedback on actions

### Stripe Checkout Flow
1. User clicks subscribe
2. Button shows loading state
3. After 10s, shows "Taking longer than expected..."
4. After 30s, shows timeout error with retry option
5. On success, redirects to Stripe checkout

---

## Implementation Order

1. Create `BackButton.tsx` component
2. Update `DashboardHeader.tsx` for logout visibility
3. Create `Subscription.tsx` page
4. Add route to `App.tsx`
5. Update `useSubscription.ts` with timeout handling
6. Update `SubscriptionCard.tsx` with better states
7. Add back buttons to all pages
8. Update edge function prices (if needed)
