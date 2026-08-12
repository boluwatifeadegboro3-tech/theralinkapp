# Restore sign-in and sign-up

## What is wrong

The hosted database and authentication service for TheraLink are paused. Every request the app makes fails before reaching the server, which is why:

- Sign-in shows "Invalid email or password" even with the correct password (the login screen treats any failure as bad credentials).
- Sign-up shows "Something went wrong. Please try again — Load failed".

Confirmed: the backend reports a paused state, and a direct request to the auth endpoint returns no response at all.

## Plan

1. Resume the paused backend.
2. Wait for it to report healthy.
3. Verify sign-in and sign-up work again against the live app, and confirm no network errors remain in the console.

No code changes are needed for this fix.
