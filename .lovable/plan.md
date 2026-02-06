
# Plan: Fix Therapist Discovery, Client Invite, and SEO Issues

## Issues Identified

| Issue | Root Cause | Impact |
|-------|------------|--------|
| Logo not appearing in online search | OG/meta URLs use `theralinkapp.lovable.app` instead of `theralinkapp.me` | Social shares and search results show broken image |
| Search glitching in Find a Therapist | No debounce - API called on every keystroke | Poor UX, unnecessary API load |
| No therapists visible | ALL 13 profiles have `therapist_available = false` | Marketplace shows empty results |
| Invite client fails | Function works, but requires therapist role - need to verify user has role | Therapists can't add clients |

---

## Solution 1: Fix SEO/Meta Tags for Custom Domain

**File**: `index.html`

Update all URLs from `theralinkapp.lovable.app` to `theralinkapp.me`:

```html
<!-- Current (broken) -->
<meta property="og:url" content="https://theralinkapp.lovable.app" />
<meta property="og:image" content="https://theralinkapp.lovable.app/og-image.png" />

<!-- Fixed -->
<meta property="og:url" content="https://theralinkapp.me" />
<meta property="og:image" content="https://theralinkapp.me/og-image.png" />
```

Also update:
- `twitter:image` URL
- Structured data `url` and `logo` fields
- `rel="canonical"` is already correct

---

## Solution 2: Add Search Debounce

**File**: `src/hooks/useTherapistMarketplace.ts`

Add a debounce to prevent API calls on every keystroke:

```typescript
// Add debounced search state
const [debouncedSearch, setDebouncedSearch] = useState('');

useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedSearch(options.searchQuery || '');
  }, 300); // 300ms debounce

  return () => clearTimeout(timer);
}, [options.searchQuery]);

// Use debouncedSearch in the filtering logic
```

This prevents the API from being called on every keystroke and only triggers after the user stops typing for 300ms.

---

## Solution 3: Fix Therapist Visibility

**Root Cause**: The database query shows ALL profiles have `therapist_available = false`. The RLS policy is working correctly, but there's no data to display.

**Two-Part Fix**:

### Part A: Add better error handling in the hook
Show a more helpful message when no therapists are available vs. when the query fails.

### Part B: Database - Set test therapist as available (optional)
For testing, update an existing therapist profile:
```sql
UPDATE profiles 
SET therapist_available = true 
WHERE id = '1700a3e1-e63b-42fe-8874-1f002bb96097';
```

This is optional - the real fix is ensuring the UI handles the empty state gracefully and therapists can enable their availability through profile settings.

---

## Solution 4: Fix Invite Client Function

**Investigation Results**:
- The `lookup_profile_by_email` function is correctly implemented
- It requires the caller to have `therapist` or `admin` role
- The function is being called correctly in the code

**Potential Issue**: The logged-in user may not be recognized as a therapist by the database function.

**Fix**: Add better error handling and logging to identify the exact failure:

```typescript
const { data: profileData, error: lookupError } = await supabase
  .rpc('lookup_profile_by_email', { _email: email.toLowerCase().trim() });

if (lookupError) {
  console.error('Lookup error:', lookupError);
  // Check if it's an authorization error
  if (lookupError.message?.includes('Unauthorized')) {
    toast({ 
      title: "Authorization Error", 
      description: "Your account doesn't have permission to invite clients.", 
      variant: "destructive" 
    });
  } else {
    toast({ 
      title: "User not found", 
      description: "No user found with this email. They must sign up first.", 
      variant: "destructive" 
    });
  }
  setInviting(false);
  return;
}
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `index.html` | Update OG/meta URLs to custom domain |
| `src/hooks/useTherapistMarketplace.ts` | Add 300ms debounce to search |
| `src/pages/Therapist.tsx` | Better error handling for invite failures |
| Database (optional) | Set test therapist as available |

---

## Technical Implementation Details

### index.html Updates
- Change 5 URLs from `theralinkapp.lovable.app` to `theralinkapp.me`
- Affects: og:url, og:image, twitter:image, and 2 structured data URLs

### useTherapistMarketplace Debounce Pattern
```typescript
const [debouncedSearch, setDebouncedSearch] = useState('');

useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedSearch(options.searchQuery || '');
  }, 300);
  return () => clearTimeout(timer);
}, [options.searchQuery]);

const fetchTherapists = useCallback(async () => {
  // Use debouncedSearch instead of options.searchQuery in filter
  if (debouncedSearch) {
    const search = debouncedSearch.toLowerCase();
    // ... filtering logic
  }
}, [debouncedSearch, options.specialties, options.minPrice, options.maxPrice]);
```

### Error Handling for Invite
The current code shows "User not found" for ALL errors. We need to distinguish between:
1. Authorization errors (user isn't a therapist)
2. Actual "user not found" errors (email doesn't exist)

---

## Expected Outcomes

| Issue | Before | After |
|-------|--------|-------|
| SEO/Logo | Broken image in shares | Logo displays correctly |
| Search | Glitches on every keystroke | Smooth 300ms debounced search |
| Therapist list | Empty (no available therapists) | Shows available therapists when they opt-in |
| Invite client | Generic "User not found" | Specific error messages for different failures |
