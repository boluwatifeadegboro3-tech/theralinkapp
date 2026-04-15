

# Fix: WelcomeBackModal showing raw `<1>` tags

## Problem
The `daysSince` translation string uses i18next `Trans` component syntax (`<1>{{days}} days</1>`) to bold the day count, but the component calls `t('welcomeBack.daysSince', { days })` which renders the `<1>...</1>` tags as literal text.

## Solution
Replace the plain `t()` call with the `Trans` component from `react-i18next`, which knows how to interpret `<1>...</1>` as JSX elements.

## Changes

**File: `src/components/dashboard/WelcomeBackModal.tsx`**
- Import `Trans` from `react-i18next`
- Replace line 61 (`{t('welcomeBack.daysSince', ...)}`) with:
  ```tsx
  <Trans
    ns="dashboard"
    i18nKey="welcomeBack.daysSince"
    values={{ days: lastCheckInDaysAgo }}
    components={{ 1: <strong /> }}
  />
  ```

One file, one change. No translation files need updating.

