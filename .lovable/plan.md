
# Fix Crowded Dashboard Navigation Menu

## Problem Identified

The desktop navigation bar displays up to 9 links horizontally, causing visual overcrowding especially for admin users with all role-based links visible:

| Current Items (All Visible) |
|----------------------------|
| Tracks, Circles, Skills, Find a Therapist, Get Help, Therapist Portal, Moderation, Admin, Enterprise |

This creates a cramped, cluttered header that's difficult to scan and doesn't scale well across screen sizes.

## Solution: Grouped Dropdown Navigation

Reorganize navigation items into logical dropdown groups while keeping primary actions immediately visible.

### New Navigation Structure

```text
[THERALINK Logo]

Primary Links (always visible):
├── Circles
├── Skills  
└── Get Help

Resources Dropdown (▾):
├── Guided Tracks
└── Find a Therapist

Console Access Dropdown (▾) - only if user has roles:
├── Therapist Portal (therapist/admin)
├── Moderation (moderator/admin)
└── Admin (admin only)

Standalone:
└── Enterprise (B2B discovery - always visible)

[Language] [Bell] [Profile] [Logout]
```

### Visual Comparison

```text
BEFORE (9 items cramped):
┌─────────────────────────────────────────────────────────────────────────┐
│ Logo │ Circles Skills Find... Get Help Therapist Mod Admin Enterprise │ 
└─────────────────────────────────────────────────────────────────────────┘

AFTER (5 items, clean):
┌─────────────────────────────────────────────────────────────────────┐
│ Logo │ Circles  Skills  Get Help  Resources▾  Console▾  Enterprise │
└─────────────────────────────────────────────────────────────────────┘
```

## Implementation Details

### File: `src/components/dashboard/DashboardNav.tsx`

**Changes:**
1. Import dropdown menu components from `@/components/ui/dropdown-menu`
2. Import icons for visual clarity (Menu, ChevronDown, Book, Users, Shield, Stethoscope, Building2)
3. Create a "Resources" dropdown containing:
   - Tracks (Book icon)
   - Find a Therapist (Users icon)
4. Create a "Console" dropdown (only shown if user has any portal access) containing:
   - Therapist Portal (Stethoscope icon) - shown for therapist/admin
   - Moderation (Shield icon) - shown for moderator/admin  
   - Admin (Shield icon) - shown for admin only
5. Keep primary items as direct links: Circles, Skills, Get Help
6. Keep Enterprise as standalone link

### Styling Approach

- Dropdown triggers styled consistently with existing nav links
- Use `text-sm text-muted-foreground hover:text-primary` for triggers
- Add subtle chevron indicator for dropdowns
- Dropdown content uses existing `DropdownMenuContent` styling
- Menu items use icons for quick visual scanning

### Translation Keys

No new translation keys needed - all existing keys in `common.json` are reused:
- `nav.tracks`, `nav.circles`, `nav.skills`
- `nav.findTherapist`, `nav.getHelp`
- `nav.therapistPortal`, `nav.moderation`, `nav.admin`
- `nav.enterprise`

New labels for dropdown triggers:
- "Resources" - add to common.json as `nav.resources`
- "Console" - add to common.json as `nav.console`

### Files to Modify

| File | Changes |
|------|---------|
| `src/components/dashboard/DashboardNav.tsx` | Refactor to use dropdown menus for grouped items |
| `src/i18n/locales/en/common.json` | Add `nav.resources` and `nav.console` keys |
| `src/i18n/locales/es/common.json` | Add Spanish translations |
| `src/i18n/locales/ar/common.json` | Add Arabic translations |

### Accessibility Considerations

- Dropdown menus inherit Radix UI's built-in keyboard navigation
- Arrow key navigation within menus
- Escape to close
- Screen reader announcements for menu state
- Focus management on open/close

### Benefits

1. **Cleaner visual hierarchy** - Primary actions (Circles, Skills, Get Help) immediately visible
2. **Scalable** - Works for users with any role combination
3. **Discoverable** - Related items grouped logically
4. **Consistent** - Uses existing dropdown component patterns
5. **Mobile-ready** - Fewer items means better fit on medium screens (md breakpoint)
