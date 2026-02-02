
# Plan: Header, Navigation & Back Button Improvements

## Summary of Changes

Based on your screenshot and requirements, I'll make the following updates:

1. **Remove sticky header** - Header will scroll with page content
2. **Remove profile icon from header** - Only keep language selector and notification bell
3. **Reorganize navigation** - Match screenshot layout with improved Resources dropdown
4. **Add back button to Check-in** - Visible during and after check-in
5. **Role-based menu variations** - Different menus based on user status

---

## 1. Update Dashboard Header

**File:** `src/components/dashboard/DashboardHeader.tsx`

Changes:
- Remove `sticky top-0` class (header scrolls with content)
- Remove the profile icon/link
- Keep: Logo, Navigation, Language selector (globe), Notification bell

```text
Before: Logo | Nav | Globe | Bell | Profile | Logout
After:  Logo | Nav | Globe | Bell
```

---

## 2. Reorganize Navigation Menu

**File:** `src/components/dashboard/DashboardNav.tsx`

New structure based on screenshot:

**Top-level Links (always visible):**
- Circles
- Skills  
- Get Help
- Resources ▼ (dropdown)
- Enterprise (if user has org) OR role-based portal link

**Resources Dropdown Contents:**
- Find a Therapist
- Circles (duplicate for discoverability)
- Apply to be a Therapist
- Tracks
- Enterprise (for general users)

**Console Dropdown (role-gated):**
- Therapist Portal (therapist/admin)
- Moderation (moderator/admin)
- Admin (admin only)

---

## 3. Add Back Button to Check-in Page

**File:** `src/pages/CheckIn.tsx`

Add a back button in the header area that navigates to dashboard:
- Visible during check-in form
- Also visible on completion/already-checked-in screens

---

## 4. Role-Based Menu Logic

The navigation will adapt based on user status:

| User Type | Main Nav | Resources Contents | Console |
|-----------|----------|-------------------|---------|
| Regular User | Circles, Skills, Get Help, Resources | Find Therapist, Apply, Tracks, Enterprise | Hidden |
| Premium User | Same | Same | Hidden |
| Org Member | Same + Enterprise link | Same (no Enterprise in dropdown) | Hidden |
| Therapist | Same | Same | Therapist Portal |
| Moderator | Same | Same | Moderation |
| Admin | Same | Same | All portals |

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/dashboard/DashboardHeader.tsx` | Remove sticky, remove profile icon |
| `src/components/dashboard/DashboardNav.tsx` | Reorganize nav, expand Resources dropdown |
| `src/pages/CheckIn.tsx` | Add back button to header |
| `src/i18n/locales/en/common.json` | Add "applyTherapist" translation key |

---

## Technical Details

### DashboardHeader Changes
```typescript
// Remove sticky positioning
className="border-b border-border bg-card/50 backdrop-blur-sm z-40"

// Remove profile icon section - only keep:
<LanguageSelector />
<MessageNotificationBell />
```

### DashboardNav New Structure
```typescript
// Top-level links
<Link to="/circles">Circles</Link>
<Link to="/skill-library">Skills</Link>
<Link to="/get-help">Get Help</Link>

// Resources Dropdown
<DropdownMenu>
  <DropdownMenuItem>Find a Therapist → /therapists</DropdownMenuItem>
  <DropdownMenuItem>Circles → /circles</DropdownMenuItem>
  <DropdownMenuItem>Apply to be a Therapist → /become-therapist</DropdownMenuItem>
  <DropdownMenuItem>Tracks → /tracks</DropdownMenuItem>
  {!hasOrganization && <DropdownMenuItem>Enterprise → /enterprise</DropdownMenuItem>}
</DropdownMenu>

// Enterprise link (only for org members)
{hasOrganization && <Link to="/enterprise">Enterprise</Link>}

// Console dropdown (role-gated - unchanged)
```

### CheckIn Back Button
```typescript
// Add at top of check-in form area
<div className="flex items-center justify-between mb-4">
  <Button variant="ghost" onClick={() => navigate('/dashboard')}>
    <ArrowLeft className="h-4 w-4 mr-2" />
    Back
  </Button>
</div>
```

---

## Translation Keys to Add

```json
{
  "nav": {
    "applyTherapist": "Apply to be a Therapist"
  }
}
```

---

## Result After Implementation

**Header:** Non-sticky, shows Logo + Nav + Globe + Bell (no profile icon)

**Navigation:** Clean top-level items with comprehensive Resources dropdown

**Check-in:** Back button always visible for easy navigation

**Role-based:** Menus adapt based on user's role and organization status
