
- Stripe session onboarding requests card and transfer capabilities together and shares HTTPS-only return-origin validation with session Checkout; Stripe requires both capabilities and secure live return URLs.

- Push senders import `base64UrlEncode` from `_shared/push.ts`; its owned-buffer conversion preserves byte views and avoids upstream encoder type drift.

- Checkout return addresses for browser-supplied origins use an exact allowlist (`create-thera-plus-checkout/return-origin.ts`), never a domain wildcard, so redirects cannot land on another app.
- Moderator access checks use `is_active_moderator` (role plus not suspended/banned), never `has_role(..., 'moderator')` alone; circle waitlists advance by database trigger when a seat frees up.
