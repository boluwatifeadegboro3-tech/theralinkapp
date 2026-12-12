
- Stripe session onboarding requests card and transfer capabilities together and shares HTTPS-only return-origin validation with session Checkout; Stripe requires both capabilities and secure live return URLs.

- Push senders import `base64UrlEncode` from `_shared/push.ts`; its owned-buffer conversion preserves byte views and avoids upstream encoder type drift.
