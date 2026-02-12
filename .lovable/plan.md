

# Privacy Policy Page for THERALINK

## Overview

Create a dedicated `/privacy-policy` page covering all data practices relevant to THERALINK, and add a link to it in the footer.

## Content Sections

The privacy policy will cover:

1. **Introduction** -- What THERALINK is (self-help and peer support, not therapy/medical)
2. **Information We Collect** -- Account data (email, nickname, country, timezone), check-in data (mood, stress, reflections), module progress, circle memberships, push notification subscriptions
3. **How We Use Your Information** -- Personalization, notifications, analytics, safety moderation
4. **Data Storage and Security** -- Encryption at rest (AES-256) and in transit (TLS), Row Level Security, hardened PII views
5. **Data Sharing** -- No selling of data, limited sharing only for safety/legal compliance
6. **Your Rights** -- Export data (existing CSV export feature), delete check-in history, delete account
7. **Push Notifications** -- What we send (wellness nudges, daily quotes), how to control them in settings
8. **Cookies and Local Storage** -- Service worker, PWA data, preferences
9. **Children's Privacy** -- Platform is for adults only
10. **Changes to This Policy** -- How users will be notified
11. **Contact** -- How to reach support

## Technical Changes

### 1. New Page: `src/pages/PrivacyPolicy.tsx`

- A clean, readable page using existing Card components
- Organized with clear headings and sections
- Includes a "Last updated" date
- Scroll-to-top on mount

### 2. Add Route in `src/App.tsx`

- Add `{ path: "/privacy-policy", element: <PrivacyPolicy /> }` to the router

### 3. Update Footer (`src/components/Footer.tsx`)

- Add a "Privacy Policy" link between the existing links

### Files Affected

- **New**: `src/pages/PrivacyPolicy.tsx`
- **Modified**: `src/App.tsx` (add route + lazy import)
- **Modified**: `src/components/Footer.tsx` (add link)

