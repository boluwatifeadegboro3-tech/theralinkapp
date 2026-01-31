
# Plan: Auto Sign-in, Dashboard Redirect, Rename AI Support, and Remove Quote Authors

## Overview

This plan addresses four requests:
1. **Keep users signed in after signup** - Ensure seamless session persistence
2. **Auto-redirect to dashboard** - Already working, just needs verification
3. **Rename "AI Support"** - Change to something friendlier like "Chat with Thera"
4. **Remove quote attributions** - Hide author names from quotes

---

## 1. Auto Sign-in After Account Creation

**Current behavior:** After signup, users are redirected to `/onboarding` but may need email verification first.

**Solution:** The redirect is already in place (`Auth.tsx` line 289). The user is signed in automatically after successful signup. If email confirmation is enabled in your backend settings, users would need to confirm first.

**Changes needed:**
- None for the redirect logic (already works)
- If you want users to skip email verification, that can be configured in Cloud settings

---

## 2. Auto-redirect Logged-in Users to Dashboard

**Current behavior:** This already works in two places:
- `Landing.tsx` (lines 43-47): Redirects authenticated users to `/dashboard`
- `Auth.tsx` (lines 122-142): Redirects based on onboarding status

**Changes needed:** None - this is already implemented correctly.

---

## 3. Rename "AI Support" → "Chat with Thera"

**What changes:**
- The dashboard card title and description
- Translation files in all languages (EN, ES, FR, AR)

**Files to modify:**

| File | Change |
|------|--------|
| `src/i18n/locales/en/dashboard.json` | Change `aiSupport.title` from "AI Support" to "Chat with Thera" |
| `src/i18n/locales/es/dashboard.json` | Change to "Habla con Thera" |
| `src/i18n/locales/fr/dashboard.json` | Change to "Discuter avec Thera" |
| `src/i18n/locales/ar/dashboard.json` | Change to Arabic equivalent |
| `src/i18n/locales/en/support.json` | Update header title |
| `src/components/emergency/AISupportPhase.tsx` | Update hardcoded text |

---

## 4. Remove Quote Authors

**Current behavior:** Quotes show with author attribution like "— Victor Hugo"

**What changes:**
- Remove the author display from the quote component
- Simplify the quote data structure

**Files to modify:**

| File | Change |
|------|--------|
| `src/data/quotes.ts` | Remove `author` field from `Quote` interface and all quote entries |
| `src/components/dashboard/DailyQuote.tsx` | Remove the footer section showing author |

**Before:**
```text
"Even the darkest night will end and the sun will rise."
— Victor Hugo
```

**After:**
```text
"Even the darkest night will end and the sun will rise."
```

---

## Technical Implementation

### Quote Data Structure Change

**Current:**
```typescript
export interface Quote {
  text: string;
  author: string;
}
```

**New:**
```typescript
export interface Quote {
  text: string;
}
```

### DailyQuote Component Change

Remove lines 64-68:
```tsx
<footer className="mt-2 pl-4">
  <cite className="text-sm text-muted-foreground not-italic">
    — {quote.author}
  </cite>
</footer>
```

---

## Summary

| Change | Files Affected | Status |
|--------|----------------|--------|
| Auto sign-in after signup | None needed | Already working |
| Auto-redirect to dashboard | None needed | Already working |
| Rename "AI Support" | 6 translation/component files | Needs implementation |
| Remove quote authors | 2 files (quotes.ts, DailyQuote.tsx) | Needs implementation |

**Estimated changes:** ~50 quote entries simplified + 6 files modified
