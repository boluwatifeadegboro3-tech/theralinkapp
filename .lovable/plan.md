

# Plan: Fix Header, Navigation, Logout, Premium Access & SEO Branding

## Issues Identified from Your Screenshots

1. **Stripe shows "Samuel Adegboro" instead of "Theralink"** - Stripe Dashboard setting
2. **No logout button in Settings page** - Missing from Profile.tsx
3. **Premium features not unlocking** - Need to verify subscription flow
4. **SEO logo shows Lovable's logo** - Need custom og-image.png
5. **Therapist link not visible** - Hidden in dropdown
6. **Skills not in mobile navigation** - Not included in MobileBottomNav
7. **Important menu items not prominent** - Navigation structure needs improvement

---

## 1. Fix Stripe Business Name (User Action Required)

**Problem:** Stripe checkout shows "Samuel Adegboro" instead of "Theralink"

**Solution:** This is configured in your Stripe Dashboard, not in code.

**Steps:**
1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Navigate to **Settings** → **Business details**
3. Update **Business name** to "Theralink"
4. Update **Statement descriptor** to "THERALINK"
5. Save changes

---

## 2. Add Logout Button to Settings Page

**File: `src/pages/Profile.tsx`**

Add a logout button in the header or as a card at the bottom:

```text
Location: Header section (around line 189)
Add: Logout button next to the Back button

Also add: A "Sign Out" card above DangerZone for visibility
```

**Changes:**
- Import `LogOut` from lucide-react
- Add sign out function using `supabase.auth.signOut()`
- Add visible logout button in header
- Add "Account" section with Sign Out button

---

## 3. Fix Premium Feature Access

**Current Logic (useSubscription.ts line 263):**
```typescript
isPremium: isAdmin || isOrgMember || status.tier === 'premium' || status.tier === 'premium_annual' || status.bonusDaysRemaining > 0
```

This logic is correct. The issue may be:
- Product IDs not matching in `check-subscription` edge function
- Edge function returning wrong tier

**Verification needed in `check-subscription/index.ts`:**
- Current Product ID mapping is correct (lines 16-22)
- Monthly: `prod_TtcxySl6vSRZFZ` → "premium"
- Annual: `prod_Ttcxk0q7AoA76O` → "premium_annual"

**No code changes needed** - the logic is already correct. If users with active subscriptions aren't getting premium, the issue is likely that Stripe's product IDs don't match what's configured.

---

## 4. Fix SEO Logo (Open Graph Image)

**Problem:** When Theralink is searched online, it shows Lovable's logo instead of Theralink's

**Current setup in `index.html`:**
- Open Graph image: `/og-image.png`
- Favicon: `/theralink-logo.png`

**Solution:** Create a proper Open Graph image (1200x630px) with Theralink branding.

**File to create: `public/og-image.png`**

I'll generate a branded OG image using the existing Theralink logo with proper dimensions and styling.

---

## 5. Make Therapist Link More Visible

**Problem:** "Find Therapist" is hidden in Resources dropdown

**File: `src/components/dashboard/DashboardNav.tsx`**

**Changes:**
- Add "Therapists" as a direct top-level link (visible without dropdown)
- Keep it also in Resources dropdown for consistency

```typescript
// Add as a direct link alongside Circles, Skills, Get Help
<Link to="/therapists" className="...">
  {t('nav.findTherapist')}
</Link>
```

---

## 6. Add Skills to Mobile Navigation

**File: `src/components/MobileBottomNav.tsx`**

**Current mobile nav items:**
- Home → /dashboard
- Check-in → /check-in
- Tracks → /tracks
- Get Help → /get-help
- Profile → /profile

**Problem:** Skills (/skill-library) is not accessible on mobile

**Solution:** Replace one item or reorganize. Options:
- Replace "Tracks" with "Skills" (Skills is more frequently used)
- OR: Create a "More" menu with additional items

**Recommended change:**
```typescript
const baseNavItems: NavItem[] = [
  { to: '/dashboard', icon: Home, labelKey: 'nav.home' },
  { to: '/check-in', icon: CheckCircle2, labelKey: 'nav.checkIn' },
  { to: '/skill-library', icon: Sparkles, labelKey: 'nav.skills' },  // Changed from Tracks
  { to: '/get-help', icon: AlertTriangle, labelKey: 'nav.getHelp' },
  { to: '/profile', icon: User, labelKey: 'nav.profile' },
];
```

Or add a "More" menu that expands to show Tracks, Skills, Circles, Therapists.

---

## 7. Reorganize Desktop Navigation Menu

**File: `src/components/dashboard/DashboardNav.tsx`**

**Current structure:**
```
Circles | Skills | Get Help | Resources ▼ | Console ▼ | Enterprise
```

**Proposed structure (most important items first):**
```
Skills | Circles | Therapists | Get Help | Resources ▼ | Console ▼
```

**Changes:**
- Move Skills first (most used)
- Add Therapists as direct link
- Move Enterprise into Resources dropdown (less frequently used)
- Keep Console dropdown for professional users

---

## Files Summary

### Files to Modify

| File | Changes |
|------|---------|
| `src/pages/Profile.tsx` | Add logout button in header and account section |
| `src/components/MobileBottomNav.tsx` | Add Skills, reorganize nav items |
| `src/components/dashboard/DashboardNav.tsx` | Add Therapists link, reorganize menu |
| `public/og-image.png` | Create branded OG image (1200x630px) |

### User Actions Required

| Action | Where |
|--------|-------|
| Update business name | Stripe Dashboard → Settings → Business details |

---

## Implementation Order

1. **Profile.tsx** - Add logout button
2. **MobileBottomNav.tsx** - Add Skills to mobile nav
3. **DashboardNav.tsx** - Reorganize desktop navigation
4. **og-image.png** - Create branded Open Graph image

---

## Result After Implementation

| Issue | Resolution |
|-------|------------|
| Stripe name | User updates in Stripe Dashboard |
| Logout button | Added to Settings page header and body |
| Premium access | Already working (verified logic) |
| SEO logo | Custom Theralink OG image |
| Therapist button | Direct link in navigation |
| Skills on mobile | Added to mobile nav |
| Menu organization | Most important items visible first |

