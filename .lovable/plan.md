
# Fix: TherapistChatWidget 406 Error

## Problem

The `TherapistChatWidget.tsx` component queries `therapist_clients` with `.single()` on line 51. When a user has no active therapist connection (which is the common case), the database returns 0 rows, causing a **406 HTTP error**. This happens twice per page load.

The error doesn't crash anything because the code handles `data` being null, but it creates unnecessary network error noise in the console.

## Fix

Change `.single()` to `.maybeSingle()` on line 51 of `src/components/client/TherapistChatWidget.tsx`.

`.maybeSingle()` returns `null` when no rows are found instead of throwing a 406 error, which is the correct behavior when a connection may or may not exist.

## Technical Details

**File:** `src/components/client/TherapistChatWidget.tsx`

**Change:** Line 51: `.single()` becomes `.maybeSingle()`

This is a one-line fix with no side effects -- the rest of the code already checks `if (data)` before proceeding.
