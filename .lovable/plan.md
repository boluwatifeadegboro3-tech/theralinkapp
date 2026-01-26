
# Full Internationalization (i18n) Implementation Plan

## Current State Analysis

### What's Already Translated
The app has translation infrastructure with 5 namespaces (common, landing, auth, dashboard, settings) in 4 languages (English, Spanish, French, Arabic). However, only a small portion of the app uses translations.

**Components using i18n**: 24 files
- Dashboard header/nav (partial)
- Auth page
- Check-in prompts
- Settings page labels

### What's NOT Translated (Hardcoded Strings)

**Over 50+ pages and components contain hardcoded English text**, including:

| Area | Examples of Hardcoded Text |
|------|---------------------------|
| Navigation | "Find a Therapist", "Therapist Portal", "Moderation", "Admin", "Enterprise" |
| MobileBottomNav | "Home", "Check-in", "Tracks", "Help", "Profile", "Clients", "Admin", "Org", "Moderate" |
| Check-In Page | "You've already checked in today", "Check-in Complete!", "Explore Guided Tracks", "Talk to Someone – Get Help" |
| Tracks Page | "Dashboard", module content, practice instructions |
| Circles Page | Day names, topic labels, join/leave buttons |
| Skills Page | "Dashboard", category names, practice UI |
| GetHelp Page | "Get Help Now", grounding tips, emergency guidance |
| Profile Page | Section headers, button labels, achievement titles |
| Therapist Portal | All tab labels, client management UI, session notes |
| Admin Portal | All analytics labels, user management UI |
| Moderator Portal | Flag management, strike system UI |
| Enterprise Portal | Organization management, billing UI |
| Support Chat | Navigation labels, AI chat interface |
| Subscription UI | Plan names, upgrade prompts, billing terms |

---

## Implementation Plan

### Phase 1: Expand Translation Namespaces

Create additional namespace files for comprehensive coverage:

**New Namespaces to Create:**
| Namespace | Purpose |
|-----------|---------|
| tracks.json | Guided tracks, modules, practice content |
| circles.json | Peer circles, session UI, moderation |
| skills.json | Skill library, practice modal, categories |
| help.json | Get Help page, crisis resources, grounding |
| therapist.json | Therapist portal, client management |
| admin.json | Admin console, analytics, user management |
| moderator.json | Moderation tools, flags, strikes |
| enterprise.json | Organization management, billing |
| subscription.json | Plans, upgrades, billing terms |
| achievements.json | Badge names, descriptions, unlock messages |
| assessments.json | Clinical assessments, questionnaires |
| support.json | AI chat, conversation UI |

### Phase 2: Update i18n Configuration

```typescript
// src/i18n/index.ts additions
ns: [
  'common', 'landing', 'auth', 'dashboard', 'settings',
  'tracks', 'circles', 'skills', 'help', 'therapist',
  'admin', 'moderator', 'enterprise', 'subscription',
  'achievements', 'assessments', 'support'
],
```

### Phase 3: Create Translation Files

For each of the 4 supported languages (en, es, fr, ar), create the new namespace files with all required keys.

**Example structure for tracks.json:**
```json
{
  "header": {
    "title": "Guided Tracks",
    "backToDashboard": "Dashboard"
  },
  "list": {
    "recommended": "Recommended for you",
    "allTracks": "All Tracks",
    "progress": "{{percent}}% complete"
  },
  "module": {
    "complete": "Complete Module",
    "next": "Next Module",
    "practice": "Practice Now"
  },
  "premium": {
    "locked": "Premium Content",
    "upgrade": "Upgrade to Access"
  }
}
```

### Phase 4: Update Components (Systematic)

**Group 1: Core Navigation (8 files)**
- MobileBottomNav.tsx
- DashboardNav.tsx
- CirclesHeader.tsx
- TracksHeader.tsx
- GetHelp.tsx (header)
- SupportChat.tsx (header)
- Various portal headers

**Group 2: Main Pages (12 files)**
- CheckIn.tsx (all hardcoded strings)
- Tracks.tsx
- Circles.tsx
- SkillLibrary.tsx
- GetHelp.tsx
- Profile.tsx
- SupportChat.tsx
- Assessment.tsx
- Onboarding.tsx
- TherapistMarketplace.tsx
- Journal.tsx
- EmergencyCalm.tsx

**Group 3: Portal Pages (4 files)**
- Therapist.tsx
- Admin.tsx
- Moderator.tsx
- Enterprise.tsx

**Group 4: Supporting Components (30+ files)**
- All components in /tracks
- All components in /circles
- All components in /skills
- All components in /therapist
- All components in /admin
- All components in /moderator
- All components in /enterprise
- All components in /subscription
- All components in /achievements
- All components in /support

### Phase 5: Handle Dynamic Content

Some content comes from the database and needs special handling:

| Content Type | Current | Solution |
|--------------|---------|----------|
| Track names | English in DB | Add translation keys, map in component |
| Circle topics | English in DB | Use TOPIC_LABELS translation object |
| Skill categories | Hardcoded | Move to skills.json namespace |
| Achievement names | English in DB | Add translation keys, map in component |
| Assessment questions | English in DB | Add translations, use i18n lookup |

**Pattern for database content:**
```typescript
// Map database values to translation keys
const getTrackTitle = (track: Track) => {
  return t(`tracks.names.${track.slug}`, { defaultValue: track.name });
};
```

---

## Technical Details

### Updated common.json (nav section)
```json
{
  "nav": {
    "home": "Home",
    "dashboard": "Dashboard",
    "tracks": "Tracks",
    "circles": "Circles",
    "skills": "Skills",
    "getHelp": "Get Help",
    "profile": "Profile",
    "logout": "Logout",
    "login": "Log In",
    "signup": "Sign Up",
    "findTherapist": "Find a Therapist",
    "therapistPortal": "Therapist Portal",
    "moderation": "Moderation",
    "admin": "Admin",
    "enterprise": "Enterprise",
    "checkIn": "Check-in",
    "clients": "Clients",
    "org": "Org",
    "moderate": "Moderate",
    "back": "Back",
    "crisis": "Crisis"
  }
}
```

### MobileBottomNav Update Pattern
```typescript
const { t } = useTranslation('common');

const baseNavItems: NavItem[] = [
  { to: '/dashboard', icon: Home, label: t('nav.home') },
  { to: '/check-in', icon: CheckCircle2, label: t('nav.checkIn') },
  { to: '/tracks', icon: BookOpen, label: t('nav.tracks') },
  { to: '/get-help', icon: AlertTriangle, label: t('nav.getHelp') },
  { to: '/profile', icon: User, label: t('nav.profile') },
];
```

---

## Files to Create

| File | Lines (approx) |
|------|----------------|
| src/i18n/locales/en/tracks.json | 80 |
| src/i18n/locales/en/circles.json | 60 |
| src/i18n/locales/en/skills.json | 50 |
| src/i18n/locales/en/help.json | 70 |
| src/i18n/locales/en/therapist.json | 100 |
| src/i18n/locales/en/admin.json | 80 |
| src/i18n/locales/en/moderator.json | 60 |
| src/i18n/locales/en/enterprise.json | 60 |
| src/i18n/locales/en/subscription.json | 50 |
| src/i18n/locales/en/achievements.json | 40 |
| src/i18n/locales/en/assessments.json | 40 |
| src/i18n/locales/en/support.json | 30 |
| (Same for es, fr, ar - 48 files total) | - |

## Files to Modify

| File | Changes |
|------|---------|
| src/i18n/index.ts | Add new namespace imports and configuration |
| src/components/MobileBottomNav.tsx | Use translation keys for labels |
| src/components/dashboard/DashboardNav.tsx | Translate remaining hardcoded strings |
| src/pages/CheckIn.tsx | Full translation coverage |
| src/pages/Tracks.tsx | Add useTranslation, replace strings |
| src/pages/Circles.tsx | Translate UI text |
| src/pages/SkillLibrary.tsx | Translate categories and UI |
| src/pages/GetHelp.tsx | Translate all emergency content |
| src/pages/Profile.tsx | Translate section headers |
| src/pages/Therapist.tsx | Full portal translation |
| src/pages/Admin.tsx | Full portal translation |
| src/pages/Moderator.tsx | Full portal translation |
| src/pages/Enterprise.tsx | Full portal translation |
| src/pages/SupportChat.tsx | Translate navigation |
| src/components/circles/CirclesHeader.tsx | Translate button text |
| src/components/tracks/TracksHeader.tsx | Translate button text |
| + 30 additional component files | Various string replacements |

---

## Execution Priority

1. **Core navigation** - Highest visibility, affects all users
2. **Main pages** (CheckIn, Tracks, Circles, Skills) - Primary user journey
3. **GetHelp page** - Critical for crisis support accessibility
4. **Profile/Settings** - User-facing configuration
5. **Portals** (Therapist, Admin, Moderator, Enterprise) - Role-specific

---

## Quality Assurance

- All new translation files will include the same keys across all 4 languages
- Arabic translations will maintain RTL compatibility (already configured)
- Fallback to English for any missing keys (already configured)
- Test language switching across all major pages
