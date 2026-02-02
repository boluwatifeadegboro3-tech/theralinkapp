
# Plan: Make Top Navigation Menus Visible on Mobile

## Problem
The navigation links and dropdown menus are hidden on mobile devices due to `hidden md:flex` classes. Currently, mobile users only see the notification bell in the header.

## Solution
Make the Resources and Console dropdowns visible on both mobile and desktop by changing their visibility classes.

---

## File to Modify

**`src/components/dashboard/DashboardHeader.tsx`**

### Changes:

1. **Change line 42** - Remove `hidden` from the dropdown container so it's always visible:
```typescript
// Before
<div className="hidden md:flex items-center gap-2">

// After  
<div className="flex items-center gap-2">
```

This will make **Resources**, **Console** (if applicable), **Language selector**, and **Notification bell** all visible on mobile in the header.

---

## Result After Implementation

**Mobile Header Layout:**
```
Logo | THERALINK     Resources ▼ | Console ▼ | 🌐 | 🔔
```

**Desktop Header Layout (unchanged):**
```
Logo | THERALINK   [Circles] [Skills] [Get Help]   Resources ▼ | Console ▼ | 🌐 | 🔔
```

The main nav links (Circles, Skills, Get Help) will remain desktop-only since they're accessible via the mobile bottom nav. Only the dropdown menus will become visible on mobile.
