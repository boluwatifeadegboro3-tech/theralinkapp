
- Stripe session onboarding requests card and transfer capabilities together and shares HTTPS-only return-origin validation with session Checkout; Stripe requires both capabilities and secure live return URLs.

- Push senders import `base64UrlEncode` from `_shared/push.ts`; its owned-buffer conversion preserves byte views and avoids upstream encoder type drift.

- Checkout return addresses for browser-supplied origins use an exact allowlist (`create-thera-plus-checkout/return-origin.ts`), never a domain wildcard, so redirects cannot land on another app.
- Moderator access checks use `is_active_moderator` (role plus not suspended/banned), never `has_role(..., 'moderator')` alone; circle waitlists advance by database trigger when a seat frees up.

- An AI service that is out of balance or busy is an expected state: functions called automatically (narration, spiral opening, progress insights, memory extraction, chat analysis) answer 200 with no content and a reason, so screens use their written fallback and no error surfaces.

- The pre-session brief's headings, model instructions and no-AI fallback live together in `generate-session-prep/brief.ts`; change them there so the written and fallback briefs keep the same sections.

- Check-in and focus inference uses the shared streamed Claude Opus Messages adapter; accept only completed non-refused responses so partial JSON and ambiguous billed calls never cause a replay.
