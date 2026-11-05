# Third-party / external API security review

Produced for THERALINK_MASTER_ROADMAP.md's third-party/API security review
item (task #200). Same house style and same limitation as
`GDPR_TECHNICAL_CONTROLS_INVENTORY.md`, `DATABASE_DEPENDENCY_MAP.md`, and
`PERFORMANCE_AUDIT.md` already in this repo: this sandbox has no live
Supabase service-role/dashboard access, no Stripe/Resend/ElevenLabs/Google/
Zoom dashboard access, and no way to actually deliver a webhook or watch a
real OAuth round-trip. Every finding below is a **static** read of the code
and migration history — cited to a file and line — not a live penetration
test. Anything that can only be confirmed from a vendor dashboard or by
sending a real request is marked "not verifiable from this sandbox," the
same honest pattern those three documents use.

## Method

1. Every `Deno.env.get(...)` call across all 98 edge functions, to get the
   actual list of external secrets this codebase holds (not an assumed
   list) — see the table below.
2. Every `import.meta.env.VITE_*` reference in `src/**`, to re-verify (not
   trust secondhand) the GDPR inventory's claim that no server-side secret
   is exposed client-side.
3. Every `fetch()`/import to an external host (`esm.sh`, `npm:`,
   `googleapis.com`, `zoom.us`, `elevenlabs.io`, `resend.com`,
   `lovable.dev`) across `supabase/functions/**`, to confirm the actual set
   of integrations rather than the brief's assumed one.
4. For each service: where the credential lives, whether an inbound webhook
   verifies a signature, rate-limiting on the Theralink-side caller
   (cross-referencing `checkRateLimit`, continuing the count
   `PERFORMANCE_AUDIT.md` §6 started), what user data flows out, and any
   concrete finding.

Confirmed secrets, by `Deno.env.get()` key (98 edge functions, all
server-side only — none of these names appear anywhere in a `VITE_*` lookup
in `src/**`, re-verified directly for this document rather than citing the
GDPR inventory's earlier pass secondhand):

| Key | Service |
|---|---|
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Stripe |
| `RESEND_API_KEY` | Resend (direct) |
| `LOVABLE_API_KEY`, `LOVABLE_SEND_URL` | Lovable AI gateway *and* Lovable's managed email API (two different products, one key — see §4) |
| `ELEVENLABS_API_KEY` | ElevenLabs |
| `GOOGLE_OAUTH_CLIENT_ID`/`_SECRET` | Google OAuth |
| `ZOOM_OAUTH_CLIENT_ID`/`_SECRET` | Zoom OAuth |
| `OAUTH_STATE_SECRET`, `OAUTH_TOKEN_ENCRYPTION_KEY` | internal — CSRF-state signing and at-rest token encryption for the two OAuth integrations above |
| `UNSUBSCRIBE_HMAC_SECRET` | internal — signs reminder-email unsubscribe tokens |
| `VAPID_PUBLIC_KEY`/`_PRIVATE_KEY`/`_SUBJECT` | Web Push (browser push services, not a vendor with its own dashboard) |
| `CRON_SECRET`, `NUDGE_ADMIN_TOKEN` | internal scheduler/admin auth, not third-party |
| `SUPABASE_URL`/`_ANON_KEY`/`_SERVICE_ROLE_KEY` | Supabase itself |

The client bundle exposes exactly four `VITE_*` values:
`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (the anon key, meant to
be public), `VITE_SENTRY_DSN` (a DSN is meant to be public — it only
authorizes *sending* events, not reading them), and
`VITE_ICO_REGISTRATION_NUMBER` (a public registration number). No Stripe,
Resend, ElevenLabs, Google/Zoom, or AI-gateway key appears client-side.

## 1. Supabase (platform)

- **JWT verification.** `supabase/functions/_shared/auth.ts`'s `verifyJwt()`
  calls `client.auth.getClaims(token)` — the asymmetric-key-compatible
  verification path, not `auth.getUser()` (the comment in that file notes
  `getUser()` doesn't verify under the newer signing-key scheme). Every
  edge function this review opened that handles per-user data calls either
  this helper or the equivalent `anonClient.auth.getClaims(token)` pattern
  before touching a user-scoped table.
- **`verify_jwt = false` in `supabase/config.toml`.** A large number of
  functions (`text-to-speech`, `spiral-chat`, `support-chat`,
  `generate-ai-insights`, `generate-session-prep`, `draft-session-note`,
  `post-checkin-reflection`, `recommend-regulation`,
  `generate-focus-insight`, the Stripe billing functions, and others) have
  the platform-level JWT gateway check turned off, which means Supabase's
  edge runtime will *not* reject an unauthenticated request before it
  reaches the function — the function itself is the only thing standing
  between an anonymous request and the AI gateway, the database, or
  Stripe. This review checked each one individually (`grep` for
  `verifyJwt`/`auth.getClaims`/`CRON_SECRET`/`has_role` inside every
  function with `verify_jwt = false`) and every user-facing one does its
  own verification before doing anything with the request; the handful
  with zero auth-check hits (`record-partial-signup`) are intentionally
  public lead-capture endpoints with no PII beyond what the visitor
  submits themselves, and are rate-limited. **Caveat:** this is "every
  function this review opened does the right thing," not "it is
  structurally impossible to add a new one that doesn't" — there's no
  CI check enforcing that a `verify_jwt = false` function contains an auth
  check, so this stays a convention, not a guarantee.
- **CORS.** Every edge function sets
  `Access-Control-Allow-Origin: '*'`. This is permissive, but the auth
  model throughout is bearer-JWT-in-header, never a cookie
  (`grep -rln "document.cookie"` across `src/**` found only a UI-state
  cookie in `src/components/ui/sidebar.tsx`, and no
  `credentials: 'include'` fetch anywhere) — so a malicious third-party
  page cannot ride an ambient session the way wildcard CORS would be
  dangerous for cookie-authenticated APIs; it would need the user's actual
  access token, which it doesn't have. Not a finding, but confirmed rather
  than assumed.
- **Service-role key.** Used only inside edge functions
  (`getAdminClient()` in `_shared/oauth.ts` and equivalent inline
  `createClient(... SUPABASE_SERVICE_ROLE_KEY)` calls elsewhere), never
  client-side. Re-confirmed by the `VITE_*` grep above.

## 2. Lovable AI gateway (`https://ai.gateway.lovable.dev`)

29 edge functions call this with `LOVABLE_API_KEY`:
`analyze-conversation`, `build-support-path`, `converse-checkin`,
`draft-session-note`, `extract-memory-facts`, `founder-copilot-briefing`,
`generate-ai-insights`, `generate-checkin-question`,
`generate-daily-reflection`, `generate-focus-insight`,
`generate-focus-plan`, `generate-reflection-prompts`,
`generate-session-prep`, `generate-weekly-discoveries`,
`generate-weekly-recap`, `overwhelm-next-step`,
`personalize-checkin-next-steps`, `post-checkin-reflection`,
`progress-insights`, `pulse-next-step`, `recommend-regulation`,
`reflect-on-checkin`, `review-therapist-application`, `spiral-chat`,
`support-chat`, `tool-entry-next-step`, `transcribe-checkin-audio`,
`update-intelligence-profile`, plus two functions that use the same key for
a *different* Lovable product (the managed email API — see §4, not the AI
gateway).

**What's sent.** This is genuinely special-category health data by GDPR's
own definition (per `GDPR_TECHNICAL_CONTROLS_INVENTORY.md` §7) — the user's
own free-text journal/Moment/Toolkit entries, check-in mood/stress scores,
and profile fields like `coping_patterns`, going to an external LLM
provider as prompt context:
- `supabase/functions/_shared/moment-writing.ts` is confirmed to be the
  single, consolidated source every one of these features reads a user's
  own written words through (matching `AGENTS.md`'s stated rule exactly):
  it pulls up to 25 of the user's last-30-days `user_tool_entries` rows,
  extracts any field that looks like free text (`TEXT_KEYS`:
  `thought`/`note`/`reflection`/`worry`/`letter`/etc., or any string ≥4
  words), and hands it to the caller as `"{date} ({tool}): \"{text}\""`
  lines. No separate, divergent copy of this logic was found anywhere else
  in the 29 functions.
  - `extract-memory-facts/index.ts` takes up to 8000 characters of a
    single journal/check-in/chat turn and asks the model to extract
    structured "memory facts" (people, triggers, worries, identity) that
    get written back to `user_memory_facts`.
  - `recommend-regulation/index.ts` takes a free-text `problem` field (up
    to 2000 chars — the user's own description of acute distress) plus
    `mood_int`/`stress_int`/`feeling_tags`/`coping_patterns`.
- **Consent gating is real but had one gap, now fixed.**
  `supabase/functions/_shared/ai-consent.ts` is a dedicated,
  server-side-only consent gate (`getAiConsent`/`consentAllows`/
  `requireAiConsent`, reading `user_preferences.ai_*_enabled` columns —
  never trusting a client-sent flag) that 24 of the 29 AI-gateway functions
  import, each against the right scope for what it's doing:
  `extract-memory-facts` checks `"memory"`, `support-chat` checks `"ai"`,
  `progress-insights`/`post-checkin-reflection`/`generate-focus-insight`
  check `"personalization"`, and — notably correct — `draft-session-note`
  and `generate-session-prep` check the **client's** `"therapist_sharing"`
  consent (not the therapist's), since those two generate therapist-facing
  output from the client's own data. Of the 5 that don't import it:
  `review-therapist-application` and `founder-copilot-briefing` are
  internal admin/founder tools operating on a therapist's application or
  aggregate product metrics, not a client's personal content, so the
  client consent model doesn't apply to them; `preview-transactional-email`,
  `auth-email-hook`, and `handle-email-events` are the unrelated
  email-product use of the same API key (§4), not AI calls at all. That
  left genuinely one gap: **`recommend-regulation` sent the user's own
  typed distress text and mood/coping data to the AI gateway with no
  consent check at all**, unlike its closest siblings
  (`post-checkin-reflection`, `generate-focus-insight`) which already gate
  on the same `"personalization"` scope for materially the same kind of
  call. **Fixed directly** in
  `supabase/functions/recommend-regulation/index.ts`: added the same
  `getAiConsent`/`consentAllows(..., "personalization")` check used by its
  siblings, degrading to the function's own existing static fallback
  response (the same copy it already returns on an AI-gateway failure)
  rather than a differently-shaped response the caller doesn't expect.
- **Rate limiting.** Of the 29, only 4 don't reference `checkRateLimit`:
  `preview-transactional-email` and `handle-email-events` (the unrelated
  email product, not AI calls), `auth-email-hook` (a Supabase auth hook
  invoked by the auth service itself, gated by the SDK's own
  `x-lovable-signature`/`x-lovable-timestamp` headers — see §4), and
  `generate-weekly-recap` (gated by `CRON_SECRET`/`x-cron-secret`, not
  user-invokable). Every genuinely user-reachable AI-gateway function in
  this codebase is rate-limited.
- **Failure handling.** Spot-checked `text-to-speech` and
  `recommend-regulation` in full: both fail safe — a non-2xx or
  unparsable gateway response returns a generic, non-crashing fallback
  (a static calming-steps response in `recommend-regulation`'s case,
  distinguishing 429/402 from a generic error) rather than a 500 that
  leaks gateway internals or an uncaught exception. `checkRateLimit`
  itself (`_shared/rate-limit.ts`) deliberately **fails open** on its own
  infra errors ("never block legitimate traffic on infra errors," per its
  own comment) — a conscious, documented trade-off, not an oversight: a
  rate-limiter outage can't become an outage multiplier, at the cost of no
  rate limiting at all during that window.
- **Unbounded conversation history — already found, not yet merged.**
  This session's separate performance audit
  (`PERFORMANCE_AUDIT.md` §6–7, on the as-yet-unmerged branch
  `perf/audit-and-index-fixes`) already found and fixed
  `support-chat/index.ts`'s per-turn `chat_messages` read being unbounded
  (confirmed still unbounded — no `.limit()` — on this branch's base,
  `supabase/functions/support-chat/index.ts` lines 321–325). Flagging the
  third-party angle specifically: until that fix merges, a long-lived
  conversation sends a growing amount of the user's own chat history to
  the external LLM on every single turn, not just a growing DB read cost.
  Not re-fixed here to avoid duplicating/conflicting with that
  already-reviewed fix on its own branch.

## 3. Stripe

- **Checkout, not raw cards.** `create-therapist-checkout/index.ts` and
  `create-enterprise-checkout/index.ts` both call
  `stripe.checkout.sessions.create({ mode: "subscription", ... })` —
  Stripe's hosted Checkout page. Card data never reaches a Theralink
  server or browser context Theralink controls.
- **Secret key.** `STRIPE_SECRET_KEY` read only via `Deno.env.get()` inside
  edge functions (`stripe-webhook`, `check-subscription`,
  `check-therapist-subscription`, `create-therapist-checkout`,
  `create-enterprise-checkout`, `customer-portal`,
  `enterprise-billing-portal`, `verify-enterprise-payment`,
  `_shared/stripe-customer.ts`); confirmed absent from any `VITE_*`.
- **Webhook signature verification: present and correct.**
  `supabase/functions/stripe-webhook/index.ts` lines 60–76: requires the
  `stripe-signature` header, and verifies it with
  `stripe.webhooks.constructEventAsync(body, signature, webhookSecret)`
  (the async variant, used specifically because "Deno's runtime doesn't
  have Node's crypto module the sync constructEvent relies on," per the
  file's own comment) before trusting anything in the payload. A failed
  verification returns 400 and never reaches the handler. This is the one
  item the task brief specifically asked to check was real rather than
  assumed, and it is — nothing needed fixing here.
- **Error handling as designed, not a bug:** a handler-logic exception
  inside a known event type still returns `200 { received: true,
  handlerError: true }` (line 113) rather than a 500 — the file's own
  comment explains this is deliberate, so a bug in Theralink's handling of
  one event type doesn't make Stripe retry-storm the endpoint; genuine
  infra failures (missing secret/key) still return 500 before signature
  verification is even attempted.
- **Rate limiting.** All 6 user-invokable Stripe functions
  (`create-therapist-checkout`, `create-enterprise-checkout`,
  `customer-portal`, `enterprise-billing-portal`, `check-subscription`,
  `check-therapist-subscription`, `verify-enterprise-payment`) call
  `checkRateLimit`. `stripe-webhook` itself correctly has none —
  rate-limiting a webhook by caller identity doesn't apply the same way
  when the signature check already gates it, and Stripe, not an untrusted
  caller, is the only legitimate source.

## 4. Resend — and the second, parallel email path

There are **two independent email-sending paths** in this codebase, not
one:

1. **Lovable's managed email API** (`LOVABLE_API_KEY`, via
   `npm:@lovable.dev/email-js`), used by
   `_shared/transactional-email-templates/send-email.ts`'s
   `sendTemplateEmail()` — which every other feature function reaches
   through `_shared/send-app-email.ts`'s `invokeAppEmail()` wrapper rather
   than calling directly. This path renders React-email templates
   server-side (`_shared/transactional-email-templates/*.tsx`, 24
   templates) and — per that file's own comment — "Lovable enforces
   suppression at send time," recorded locally into `suppressed_emails`
   and `email_send_log` by `handle-email-events/index.ts`, which is a
   webhook built with `npm:@lovable.dev/email-js`'s
   `createEmailWebhookHandler` (its own signature verification is inside
   that package, which this sandbox cannot inspect further — **not
   verifiable from here**, same category as the DB-pooling caveat in
   `PERFORMANCE_AUDIT.md` §5). `auth-email-hook/index.ts` (Supabase's
   signup/magic-link/recovery email hook) is built the same way with
   `createAuthEmailHandler`, and its CORS allowlist explicitly names
   `x-lovable-signature`/`x-lovable-timestamp` headers, consistent with
   HMAC-style webhook verification happening inside that SDK.
2. **Direct Resend calls** (`RESEND_API_KEY`, raw `fetch` to
   `https://api.resend.com`) in 10 functions:
   `send-therapist-weekly-review`, `send-moderator-notification`,
   `send-reengagement-email`, `send-daily-reminder`,
   `send-credential-notification`, `send-welcome-email`,
   `enforce-retention`, `send-connection-notification`,
   `send-signup-reminder-emails`, `send-test-reminder`.

**HTML-injection check (as the task brief asked, on
`_shared/transactional-email-templates/`):** that directory's templates
are React-email components (JSX escapes by default), so injection there
would require React-email itself to have a flaw, not this codebase's
templates. The real risk is the *other* path — the 10 functions building
raw HTML strings by hand with template literals. Checked all 10 for every
place a user-controlled field (`nickname`, `rejectionReason`, a circle's
`title`/`topic`) gets interpolated into HTML: 8 of 10 define and use their
own `escapeHtml()` (`&`/`<`/`>`/`"`/`'` entity-encoding) around every such
field before interpolation (e.g. `send-welcome-email/index.ts` line
98–103, `send-credential-notification/index.ts` line 244–250,
`send-connection-notification/index.ts` line 94–95). `enforce-retention`
inlines the same escape chain rather than naming the function, and
`send-test-reminder` interpolates no user-controlled field at all (it's an
admin-gated, `has_role`-checked test-send with fixed internal copy) — so
all 10 were, on inspection, fine. This is a positive finding, not a gap:
whoever wrote these was consistently defending against exactly this.

**A real gap: the two paths don't share a suppression list.**
`suppressed_emails` is written only by `handle-email-events` — i.e. only
for mail sent through the Lovable-managed path. None of the 10
direct-Resend functions check `suppressed_emails` before sending
(confirmed by grep: zero hits for `suppressed_emails` across all 10).
Two of them (`send-reengagement-email`, `send-daily-reminder`) do check a
narrower, purpose-specific flag (`profiles.reengagement_email_unsubscribed`)
before sending, but that only covers an explicit reengagement-email
unsubscribe — it says nothing about a hard bounce or a spam complaint on
that same address, which Resend would know about (if its own webhooks are
configured — **not verifiable from this sandbox**) but this codebase has
no listener for on the direct-Resend side. The other 8 direct-Resend
functions (`send-therapist-weekly-review`, `send-moderator-notification`,
`send-credential-notification`, `send-welcome-email`, `enforce-retention`,
`send-connection-notification`, `send-signup-reminder-emails`,
`send-test-reminder`) check no suppression state at all before sending.
**Not fixed here** — unifying this correctly means deciding whether
Resend's dashboard has its own bounce/complaint webhooks pointed anywhere,
and that's dashboard configuration this sandbox cannot see; documented as
a follow-up (§9) rather than guessed at.

**Unsubscribe-link security, specifically (as the task brief asked):** the
live, working flow (`/unsubscribe` → `src/pages/Unsubscribe.tsx` →
`unsubscribe-reengagement/index.ts`) uses a token that is
`base64(userId|timestamp|HMAC-SHA256(userId|timestamp))`
(`unsubscribe-reengagement/index.ts` lines 11–37), checked for a valid
HMAC signature and a 7-day age limit before trusting the embedded
`userId`. This is **not guessable or enumerable** — it's cryptographically
bound to a specific user and timestamp, not a sequential ID or a bare
user ID; an attacker without `UNSUBSCRIBE_HMAC_SECRET` cannot forge one for
an arbitrary victim. Good design, confirmed rather than assumed.

**A genuinely broken link, found while checking the above (not fixed —
needs a product decision, not a one-line patch):**
`send-therapist-weekly-review/index.ts` line 119 links to
`https://theralinkapp.me/email-unsubscribe` with **no token appended at
all**. That page, `src/pages/EmailUnsubscribe.tsx`, in turn calls an edge
function named `handle-email-unsubscribe` (lines 37 and 61) — which **does
not exist anywhere in `supabase/functions/`** (confirmed: no directory, no
`supabase/config.toml` entry, no other file referencing that name). So
every "Unsubscribe" link in a therapist's weekly-review email is dead
twice over: it carries no identifying token, and even a correct one would
hit a 404. This is distinct from the working `/unsubscribe` flow above
(different route, different page, different — missing — backend) and
distinct from the suppression-list gap above (this is simply unimplemented,
not unwired). Not fixed directly: it needs a decision on whether
therapist-weekly-review opt-outs should write to a new preference column
or reuse an existing one, and a new or reused token-issuing function —
more than a safe, narrow patch, and not something this sandbox can verify
end-to-end (no real email delivery to click through).

## 5. ElevenLabs

- **What's sent.** `text-to-speech/index.ts` is the only function that
  calls ElevenLabs. Its only caller in the frontend is
  `src/hooks/useElevenLabsAudio.ts`, used from exactly three components:
  `AppearanceSettings.tsx` (a voice-preview), `ModuleContent.tsx`, and
  `LessonCard.tsx` — i.e. it narrates static, app-authored educational
  module/lesson copy, never a user's own journal/check-in/chat text. This
  is already minimum-necessary: no path sends free-text personal content
  to ElevenLabs.
- **API key.** `ELEVENLABS_API_KEY` is read from `Deno.env` only, inside
  the one function; absent from `VITE_*`.
- **Abuse limits.** Rate-limited per-user (5/min) and per-IP (20/min)
  (lines 59–60), input capped at 5000 characters (line 84), and only two
  hardcoded preset voice IDs are selectable (line 102–109) — "to prevent
  unauthorized premium-voice usage," per its own comment — so a caller
  can't pass an arbitrary ElevenLabs voice ID. Reasonable cost-control
  posture for a per-character-billed API; no finding.

## 6. Google & Zoom OAuth (video-session integrations)

The task brief's own caveat was right: of the ~22 frontend files that
mention "zoom"/"google," only the actual OAuth round-trip matters, which
lives entirely in 6 edge functions plus one shared module:
`oauth-google-start`, `oauth-google-callback`, `oauth-zoom-start`,
`oauth-zoom-callback`, `_shared/oauth.ts`, and
`sync-video-session-integrations` (which uses already-stored tokens, not
the OAuth flow itself), plus the one frontend page that drives it,
`src/pages/OAuthCallback.tsx`.

- **CSRF / state handling.** `_shared/oauth.ts`'s `signOAuthState()`
  produces `base64url(JSON{u:userId,p:provider,t:timestamp}) + "." +
  base64url(HMAC-SHA256(...))`, signed with `OAUTH_STATE_SECRET`.
  `verifyOAuthState()` checks the signature and a 10-minute expiry
  (lines 67–87). Critically, both callbacks then check
  `stateData.user_id !== user.id` (`oauth-google-callback/index.ts` line
  36, `oauth-zoom-callback` line equivalent) — the state is bound to the
  *authenticated session that started the flow*, not just a generic
  anti-forgery nonce, so one user's OAuth code can't be redeemed against
  another user's session even if a state token leaked. The browser-side
  `OAuthCallback.tsx` does no independent state storage at all; it simply
  forwards `code`+`state` to the edge function, which is correct here —
  the state is self-verifying, so there's nothing for the client to check
  against.
- **Scope minimization.** Google requests only
  `https://www.googleapis.com/auth/calendar.events`
  (`oauth-google-start/index.ts` line 15) — not full Calendar or any
  broader Google scope. Zoom requests `user:read meeting:write`
  (`oauth-zoom-start/index.ts` line 15) — read-profile and create-meeting
  only, not account-admin or recording access. Both are the minimum each
  integration's stated purpose (create a meeting, add a calendar event)
  needs.
- **Token storage.** `therapist_oauth_connections.access_token` and
  `.refresh_token` are stored AES-GCM-encrypted
  (`encryptToken()`/`decryptToken()`, `_shared/oauth.ts` lines 89–106,
  random 12-byte IV per encryption, key from `OAUTH_TOKEN_ENCRYPTION_KEY`)
  — **encrypted at rest**, not just relying on RLS. `account_email` and
  `scope` are stored in plaintext, which is appropriate (not secrets).
  Refresh logic (`getValidAccessToken()`, lines 162–204) re-encrypts on
  every refresh and correctly falls back to reusing the existing refresh
  token when a provider doesn't issue a new one.
- **Redirect-origin validation.** `validateRedirectOrigin()` (lines
  206–221) whitelists exact hosts
  (`theralinkapp.me`/`www.theralinkapp.me`/`*.lovable.app`/
  `*.lovableproject.com`/`*.lovable.dev`/`localhost:8080`) rather than
  trusting an arbitrary client-supplied origin for the OAuth
  `redirect_uri`.
- **A real gap: no rate limiting on any of the 4 OAuth-flow functions.**
  Unlike every other category in this review, `oauth-google-start`,
  `oauth-google-callback`, `oauth-zoom-start`, and `oauth-zoom-callback`
  have zero `checkRateLimit` calls. They are JWT-gated (not anonymous), so
  this isn't an open door, but it is a real gap against the same standard
  every other authenticated, externally-calling function in this codebase
  is held to elsewhere in this review (ElevenLabs, the AI gateway, Stripe
  billing) — a compromised or scripted account could hammer Google's or
  Zoom's token/userinfo endpoints through these functions with nothing
  throttling it app-side, which is a griefing vector against the app's own
  OAuth client quota, not just a Theralink cost concern. **Not fixed
  here** — unlike `recommend-regulation`'s missing consent check (a single
  self-contained addition mirroring an exact existing sibling pattern),
  this touches 4 files and the right limits/windows for an OAuth
  token-exchange endpoint are a product/ops judgment call (too tight and a
  legitimate reconnect during a slow network retry gets blocked), so it's
  listed as a follow-up (§9) instead of guessed at.

## 7. Sentry

- **Dormant by default.** `src/lib/sentry.ts`'s `initSentry()` is a no-op
  unless `VITE_SENTRY_DSN` is set, and even then it's error-reporting only
  (`tracesSampleRate: 0` — no performance/session tracing, so no separate
  stream of user navigation data).
- **Narrow call surface.** `reportToSentry()` is called from exactly one
  place, `logClientError()`, which is itself called only from
  `ErrorBoundary.tsx`, `RouteErrorBoundary.tsx`, and `main.tsx`'s
  `window.onerror`/unhandled-rejection handler — i.e. only generic
  React-render-crash and route-load errors, never a hand-rolled
  `Sentry.captureMessage` scattered through feature code. The `extra`
  context sent alongside is always exactly `{ boundary, pathname }`
  (`logClientError.ts` line 33) — never the error-triggering component's
  props or state.
- **A real gap, fixed directly: no `beforeSend`, and several real routes
  put a bearer-strength token in the URL itself.** `src/pages/Auth.tsx`
  (lines 99–111) explicitly forwards `window.location.hash` (which carries
  Supabase's legacy recovery-link `access_token=...&type=recovery`) when
  navigating to `/reset-password`; `/unsubscribe` and `/email-unsubscribe`
  carry the HMAC unsubscribe token in `?token=`; and
  `/integrations/:provider/callback` carries Google/Zoom's `?code=`
  and the signed OAuth `?state=` during the live callback (before
  `OAuthCallback.tsx` consumes and discards them). Sentry's default
  browser integrations attach the current page URL
  (`event.request.url`) and navigation/click breadcrumbs
  (`breadcrumb.data.url`/`.to`/`.from`) to *every* captured event,
  including the query string and hash, with no scrubbing unless
  `beforeSend`/`beforeBreadcrumb` does it — and this file had neither. A
  crash on any of those pages while that token was still live in the URL
  would have shipped it to Sentry's servers as part of the event. **Fixed
  directly** in `src/lib/sentry.ts`: added `beforeSend` and
  `beforeBreadcrumb` hooks that strip everything after `?`/`#` from
  `event.request.url` and from any breadcrumb's `url`/`to`/`from` field,
  keeping only origin+pathname (which is all error grouping needs).
  Checked this doesn't regress anything observable: `npx tsc --noEmit`,
  `npm run lint`, and the full `npx vitest run` suite (534 tests) all pass
  unchanged, and `npm run build` succeeds.
- **Console/DOM breadcrumbs reviewed, not found to carry user content
  here.** Sentry's default `Breadcrumbs` integration also records
  `console.*` calls and DOM clicks. Grepped every `console.*` call site in
  `src/**` (173 total) for one passing raw message/content/journal-like
  variables — none found that log free-text user content rather than a
  generic error object or a developer-authored label (e.g.
  `useSupportChat.ts` line 400 logs `'Error saving message:', error` — the
  Supabase error object, not the chat message itself). Also confirmed no
  `.ilike()`/`.textSearch()` call anywhere in `src/**` that would put
  free-typed search text into a request URL a fetch breadcrumb could
  capture. This is "reviewed and not found," not "proven absent for all
  time" — a future `console.error('failed:', fullEntry)` added without
  this in mind would still leak through breadcrumbs; the new `beforeSend`
  above is defense-in-depth for URLs specifically, not a general
  breadcrumb scrubber.

## 8. Web Push (VAPID) — not a vendor API in the usual sense, included for completeness

Not one of the task brief's named services, but it's the one other
external-facing credential pair in the `Deno.env` table above.
`VAPID_PRIVATE_KEY` is server-side only; `VAPID_PUBLIC_KEY` is, correctly,
hardcoded directly in `src/hooks/usePushNotifications.ts` (line 5) — VAPID
public keys are designed to be public (the browser's push service needs
it to set up the subscription), so this is not a leak, it's the protocol
working as intended.

## 9. Not fixed here — follow-up list

Roughly severity-ordered, for a human with dashboard/deploy access:

1. **`send-therapist-weekly-review`'s unsubscribe link is completely
   dead** (§4) — no token in the link, and the page it points to calls an
   edge function that doesn't exist. Needs a product decision on the
   preference model before it can be wired up correctly.
2. **The two email-sending paths (Lovable-managed vs. direct Resend) don't
   share a suppression list** (§4) — a bounce/complaint recorded via one
   path isn't honored by the other. Needs confirming whether Resend's own
   dashboard has bounce/complaint webhooks configured at all before
   deciding how to unify this.
3. **No rate limiting on the 4 OAuth-flow functions**
   (`oauth-google-start`/`-callback`, `oauth-zoom-start`/`-callback`) —
   §6. Self-contained to add, but the right limits are a judgment call
   this sandbox shouldn't guess at.
4. **`@lovable.dev/email-js`'s webhook-signature verification internals**
   (used by `handle-email-events` and `auth-email-hook`) — not
   inspectable from this sandbox; worth a human confirming what that
   package actually checks, the same category of gap as
   `PERFORMANCE_AUDIT.md`'s Supavisor-pool-mode item.
5. **Whether Resend's own dashboard has bounce/complaint/delivery
   webhooks pointed anywhere** for the 10 direct-Resend functions — not
   verifiable from this sandbox, and a prerequisite for #2.
6. Re-confirm, from the live Stripe dashboard, that the webhook endpoint
   URL registered there actually matches this deployed function and that
   `STRIPE_WEBHOOK_SECRET` matches that specific endpoint's signing
   secret — the code-level check (§3) is correct, but which endpoint it's
   actually wired to in Stripe's dashboard isn't something this sandbox
   can see.

## 10. What this document doesn't cover

- Vendor-side configuration: Stripe/Resend/ElevenLabs/Google/Zoom dashboard
  settings, webhook endpoint registration, API key rotation history, or
  org-level scopes/quotas — all of it dashboard-only and outside this
  sandbox, consistent with every other document in this series.
- Whether any of these vendors has a signed Data Processing Agreement or
  an international-transfer safeguard — that's
  `GDPR_TECHNICAL_CONTROLS_INVENTORY.md` §6's territory, not re-litigated
  here.
- Load/abuse testing against real rate limits — confirming a
  `checkRateLimit` call exists and what window it uses is not the same as
  confirming it holds up under real concurrent abuse.
- A full character-by-character audit of every AI-gateway system prompt
  for prompt-injection resistance (e.g. whether a user's own written text,
  once inside a prompt, could manipulate the model's output in a way that
  matters) — out of scope for a *third-party integration* security
  review; this document covers what leaves the app and how the channel to
  each vendor is secured, not model-output safety.
