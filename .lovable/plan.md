

# Eliminate Loading Between Sections

## Problem
All pages use `React.lazy()` which triggers a `Suspense` fallback (SplashScreen) on every navigation. Even with `requestIdleCallback` preloading, there's a race — if the user navigates before idle preload completes, they see the splash screen.

## Solution
Convert the core navigation pages from lazy imports to **eager imports**. Pages that users switch between frequently should load with the initial bundle. Keep lazy loading only for infrequently visited pages (admin, enterprise, legal, etc.).

## Changes in `src/App.tsx`

**Eagerly import these pages** (remove `lazy()` wrapper):
- Dashboard, CheckIn, Progress, GetHelp, Profile, Journal, TherapeuticTools, SupportChat, Growth, Activity, Reflections, EmergencyCalm, SkillLibrary, Tracks

**Keep lazy** (rarely visited):
- Landing, Auth, Onboarding, PreAuthQuestionnaire, Moderator, Admin, NotFound, Therapist, TherapistClient, Enterprise, EnterpriseSetup, TherapistMarketplace, TherapistProfilePage, BecomeTherapist, TherapistSignup, AppGuide, PrivacyPolicy, StabilitySprint, Assessment, Unsubscribe, Terms, MyTherapist, JournalNewEntry, Contact, JoinTherapist, and all legal pages

**Remove** the `requestIdleCallback` preload block (no longer needed for eagerly loaded pages).

**Keep** the `Suspense` boundary for the remaining lazy pages — it just won't trigger for the core ones.

This increases the initial bundle slightly but eliminates all loading screens when switching between the main app sections.

