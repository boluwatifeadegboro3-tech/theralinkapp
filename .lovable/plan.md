
# Plan: Move Resources/Console to Header & Make Footer Non-Sticky

## Summary of Changes

1. **Move Resources and Console dropdowns** to the header's right side (next to notification bell and language selector)
2. **Remove sticky positioning from mobile bottom nav** - it will scroll with the page content

---

## 1. Restructure Dashboard Header

**File:** `src/components/dashboard/DashboardHeader.tsx`

Move the Resources and Console dropdowns from `DashboardNav` into the header's right section, alongside the notification bell.

**New layout:**
```
Logo | THERALINK          [Circles] [Skills] [Get Help]     Resources ▼ | Console ▼ | 🌐 | 🔔
```

Changes:
- Import dropdown components and icons
- Add Resources dropdown next to LanguageSelector
- Add Console dropdown (role-gated) next to Resources
- Keep LanguageSelector and MessageNotificationBell at the end

---

## 2. Simplify Dashboard Nav

**File:** `src/components/dashboard/DashboardNav.tsx`

Remove the Resources and Console dropdowns from this component since they're moving to the header.

**Keep only:**
- Circles (direct link)
- Skills (direct link)
- Get Help (direct link)
- Enterprise (direct link, for org members only)

---

## 3. Make Mobile Bottom Nav Non-Sticky

**File:** `src/components/MobileBottomNav.tsx`

Remove fixed positioning so it scrolls with page content.

**Change:**
```typescript
// Before
className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-t border-border safe-area-pb"

// After
className="bg-card/95 backdrop-blur-sm border-t border-border mt-auto"
```

This will require pages to include the MobileBottomNav at the bottom of their scrollable content area.

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/dashboard/DashboardHeader.tsx` | Add Resources and Console dropdowns to header right section |
| `src/components/dashboard/DashboardNav.tsx` | Remove dropdowns, keep only direct links |
| `src/components/MobileBottomNav.tsx` | Remove `fixed bottom-0` positioning |

---

## Technical Details

### DashboardHeader.tsx
```typescript
// Add imports for dropdown components and icons
import { ChevronDown, Book, Users, Shield, Stethoscope, Building2, UserPlus, Search } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

// In the header's right section:
<div className="flex items-center gap-2">
  {/* Resources Dropdown */}
  <DropdownMenu>
    <DropdownMenuTrigger>Resources ▼</DropdownMenuTrigger>
    <DropdownMenuContent>
      {/* Find Therapist, Circles, Apply, Tracks, Enterprise */}
    </DropdownMenuContent>
  </DropdownMenu>
  
  {/* Console Dropdown (role-gated) */}
  {hasConsoleAccess && (
    <DropdownMenu>
      <DropdownMenuTrigger>Console ▼</DropdownMenuTrigger>
      <DropdownMenuContent>
        {/* Therapist Portal, Moderation, Admin */}
      </DropdownMenuContent>
    </DropdownMenu>
  )}
  
  <LanguageSelector />
  <MessageNotificationBell />
</div>
```

### DashboardNav.tsx (Simplified)
```typescript
// Only keep direct navigation links
<nav className="hidden md:flex items-center gap-6">
  <Link to="/circles">Circles</Link>
  <Link to="/skill-library">Skills</Link>
  <Link to="/get-help">Get Help</Link>
  {hasOrganization && <Link to="/enterprise">Enterprise</Link>}
</nav>
```

### MobileBottomNav.tsx
```typescript
// Remove fixed positioning
<nav className="bg-card/95 backdrop-blur-sm border-t border-border mt-auto">
  {/* ... nav items ... */}
</nav>
```

---

## Result After Implementation

**Header:** Logo + Nav Links + Resources ▼ + Console ▼ + 🌐 + 🔔

**Mobile Footer:** Scrolls with page content (not sticky at bottom)

**Navigation:** Clean separation - direct links in nav bar, dropdowns in header utilities area
