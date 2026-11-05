# AI integration audit

Produced for THERALINK_MASTER_ROADMAP.md's "consolidated cross-system AI
integration audit" item (punch-list #201). Each AI-calling surface in this
codebase — Thera chat, progress insights, check-ins, memory, Toolkit,
session-prep, weekly/daily digests — was very likely built independently of
the others, at different times, by different passes. This document checks
whether they actually behave consistently with each other and with
AGENTS.md's own standing rules, rather than assuming they do.

**What this is and isn't.** This sandbox has no live Lovable AI gateway
credentials and no way to actually invoke `https://ai.gateway.lovable.dev`
and see a real response — every finding below comes from reading the code
that constructs the request and handles the response, never from observing
real model behavior. Where that matters (does a given prompt actually
produce good output, does a model behave the way its name suggests), this
document says so explicitly instead of guessing. The verification bar for
the one code change made here is "the code is syntactically and
behaviourally correct and doesn't break anything that was passing" — not
"the AI's replies are good," which nothing in this sandbox can check.

This document also does not re-litigate `PERFORMANCE_AUDIT.md` §7
(`supabase/functions/support-chat/index.ts`'s conversation-history read being
capped at `.limit(60)` to bound both DB cost and the tokens sent to the AI
gateway). That work lives on the separate `perf/audit-and-index-fixes`
branch, not yet merged into `main` as of this audit — this document's own
base branch (cut from `main`) still shows the pre-fix, unbounded
`.order("created_at", { ascending: true })` read with no `.limit()` at
`supabase/functions/support-chat/index.ts:321-325`. Stated here once, for
accuracy, not as a new finding to fix in this pass: it is already found,
already fixed, and just hasn't reached this branch yet. Everything else in
this document is genuinely new.

## Method

Every function named in the task brief was read in full: `support-chat`,
`analyze-conversation`, `progress-insights`, `extract-memory-facts`,
`_shared/moment-writing.ts`, `tool-entry-next-step`, `recommend-regulation`,
`generate-session-prep`, `draft-session-note`, `converse-checkin`,
`generate-checkin-question`, `post-checkin-reflection`,
`personalize-checkin-next-steps`, `reflect-on-checkin`, `pulse-next-step`,
`overwhelm-next-step`, `generate-weekly-recap`, `generate-weekly-discoveries`,
`generate-daily-reflection`, `generate-focus-insight`, `generate-focus-plan`,
`generate-reflection-prompts`. A repo-wide grep for
`ai.gateway|LOVABLE_API_KEY|chat/completions` found 31 edge functions that
call the AI gateway in some form, confirming the task brief's own count;
the ~9 outside the task's named list were spot-checked too (see the end of
§6) to make sure nothing structurally different was happening just outside
the list's edge. "Library" and "Moments recommendations" are also named in
the brief — neither has any AI integration at all, and that is itself a
finding, not an omission (see their own subsections below).

## Per-system findings

### Thera chat — `support-chat`, `analyze-conversation`

`support-chat` gates on `requireAiConsent(supabase, authenticatedUserId,
"ai", corsHeaders)` (line 290) — the broadest scope, correct for a general
chat companion. It builds a large `userContext` string from profile,
check-ins, module/track progress, thought challenges, clinical assessments,
spiral sessions, tool-usage counts, conversation titles, `user_memory_facts`
(top 20) and `check_in_themes` (last 20), plus `recentMomentWriting()` from
`_shared/moment-writing.ts`. Every one of these reads is either a `.limit()`
on a handful of rows or a single-row profile/snapshot read — nothing here
sends more raw data than the prompt needs, aside from the known, already-
fixed `chat_messages` history issue noted above. Crisis language is
detected deterministically (`scanForCrisisLanguage`, never an AI judgment
call) and always writes to `risk_flags` so a connected therapist or admin is
alerted — this is the fix AGENTS.md's safeguarding rule describes, not
something this pass needed to touch.

`analyze-conversation` gates on `"personalization"` instead of `"ai"` — a
narrower scope than its sibling for conceptually the same job (reading a
chat transcript and inferring emotional state). This isn't necessarily
wrong — `getAiConsent`'s own `consentAllows()` only returns true for
`"personalization"` when `aiFeatures` is *also* true, so a `"personalization"`
check is strictly at least as strict as `"ai"` — but it means a user who
disabled personalization specifically (while leaving general AI features on)
gets analyze-conversation's AI call silently replaced by a neutral fallback
while still being able to chat with Thera. Worth a product decision on
whether that's the intended split; not changed here (see §Follow-up).
Sends only the last 6 messages, truncated to 4000 chars each — already
bounded. Model: `google/gemini-2.5-flash-lite`.

### Progress insights — `progress-insights`

This is the strongest-engineered function in the set, and matches
AGENTS.md's description of it closely. Consent: `"personalization"`
(line 92). Caching: `progress_insight_cache`, keyed on `(user_id, day)` plus
a `source_hash` of the prompt version and the actual evidence text — a
cache hit returns instantly even if the day is the same but nothing new was
written, and a cache miss still rate-limits AI calls to 6/hour per user
(line 214). Evidence rule: every item (`patterns`, `goingWell`, `changing`,
`helps`) is filtered in code, not just asked for in the prompt — the
`clean()` function (lines 287-306) drops any date the model claims that
isn't backed by `sourcesByDate`, a real row explicitly built from the same
`check_ins`/`reflections`/`actions`/moments/`user_memory_facts` queries, and
then requires `dates.length >= 2` after that filter. This is the "enforces
at least two dated mentions per item in code" AGENTS.md describes, and it
is real: the model's own self-reported dates are never trusted on their
own. Model: `openai/gpt-6-astra`, with `reasoning: { effort: "low" }` —
notably different from every other function in this audit, all of which use
the `chat/completions` endpoint rather than `/v1/responses` with streamed
SSE deltas (see §6).

### The memory system — `extract-memory-facts`, `_shared/moment-writing.ts`

`extract-memory-facts` gates on `requireAiConsent(supa, user.id, "memory",
corsHeaders)` (line 87) — the correct, most specific scope, matching
AGENTS.md's naming. Input is capped at 8000 chars (`MAX_TEXT`), the "already
remembered" context handed to the model is capped at 20 rows, and the model
can return at most 6 facts. Certainty levels (`observed`/`likely`/
`hypothesis`) are enforced server-side, not just requested in the prompt —
the model can't claim a fourth, invented certainty value, since unrecognized
values fall back to `"observed"` only via an explicit allow-list check.
Model: `google/gemini-3.1-flash-lite`.

`_shared/moment-writing.ts` is a genuinely small, well-scoped module:
`recentMomentWriting()` reads `user_tool_entries.entry_data`, picks out
fields that look like free text (a fixed `TEXT_KEYS` list, or any string
≥4 words), joins and truncates each entry to 400 chars, and returns at most
`limit` (default 25) items from the last `days` (default 30). It fails
closed — a thrown error returns `[]`, not a rejected promise, specifically
so a `Promise.all` in a caller like `progress-insights` never crashes on a
transient read failure. This module is genuinely reused consistently by
every function that imports it: `support-chat`, `converse-checkin`,
`generate-checkin-question`, `generate-focus-plan`, and `progress-insights`
all call it with the same two functions and never duplicate its query or
its text-extraction logic. See §5 below for where the AGENTS.md claim about
it is narrower than it sounds.

### Toolkit AI — `tool-entry-next-step`, `recommend-regulation`

`tool-entry-next-step` is correctly gated: `getAiConsent`/`consentAllows(…,
"personalization")` at line 128, with an explicit comment explaining *why*
it uses the bare helper instead of `requireAiConsent()` — its response shape
has no "declined" marker the caller checks, so a decline has to resolve
through the same deterministic fallback used for "no API key." It also
runs a deterministic crisis keyword scan (`keywordRisk`, from
`_shared/risk-keywords.ts`) *before* ever calling the model, short-circuiting
straight to a fixed safety response for high-risk disclosures. Input is a
single just-saved tool entry, flattened and capped at 1200 chars. Model:
`google/gemini-2.5-flash`.

`recommend-regulation` had **no AI-consent check at all** before this pass —
the one real, verifiable gap found in this audit. It authenticates the
user, rate-limits, reads the user's last 3 check-ins (`mood_int`,
`stress_int`, `feeling_tags`) and their `profiles.coping_patterns`/
`support_goals`, builds a prompt from that plus an optional free-text
`problem` field (capped at 2000 chars), and sends all of it to the AI
gateway — functionally the same shape of work as `tool-entry-next-step`
(check-in/profile context → personalized AI reply), which already checks
consent. This diverged, not by any visible product decision (nothing in the
file explains why it would be exempt), from every other function in this
list. **Fixed in this pass** — see §Fixed below.

### Library

No finding to make here beyond: Library has no AI integration whatsoever.
A repo-wide grep for `ai.gateway`/`LOVABLE_API_KEY` across both
`supabase/functions/**` and `src/**` returns nothing under anything
library-named. Content is static/curated (`LIBRARY_GUIDES`), so none of
this audit's six dimensions apply to it.

### Moments recommendations

Also has no AI integration, and — unlike Library — this is explicit and
deliberate rather than simply "not built yet." `src/lib/momentRecommendations.ts`
is a client-side, regex-keyword-against-a-fixed-rule-table lookup
(`RULES`, 8 entries) over what a person typed in a Moment's optional
"what might have triggered this?" field, mapping to an existing Library
guide's own pre-written Toolkit action and guide link. Its own header
comment states the rationale directly: "per the roadmap's own instruction,
a small rules-based lookup, not an AI-generated recommendation (no
clinical-claims review needed for a fixed, reviewable mapping)." Consent
gating doesn't apply because no personal data ever leaves the browser for
this feature — worth stating plainly rather than reporting "N/A" with no
explanation.

### Session-prep — `generate-session-prep`, `draft-session-note`

Both are therapist-facing (not client-facing) functions and both correctly
use the `"therapist_sharing"` consent scope — distinct from the
`"personalization"`/`"memory"` scopes every client-facing function above
uses, and correctly so, since this is data being shown to someone other
than the person who wrote it. Both also independently re-filter every
`check_ins` (and, for `generate-session-prep`, `captured_moments` and
`reflections`) read with `.eq("is_shared_with_therapist", true)` — a second,
narrower gate than the coarse consent flag, with `draft-session-note`'s own
comment explaining exactly why: `requireAiConsent()` only gates the feature
toggle, not which individual rows the client chose to share, so skipping
this filter would leak a client's *unshared* entries into a therapist-facing
AI output. This is the right pattern, applied consistently in both places
that need it.

`generate-session-prep` sends a genuinely large amount of raw text per
call: up to 90 check-ins, 50 captured-moment entries and 60 tool entries
over a 90-day window, each individually capped (`compactText(…, 300)` /
`compactText(…, 260)`), assembled into one JSON `dataset` object and handed
to the model with no further trimming. Each field is capped per-row, so this
isn't the same *unbounded* class of bug `PERFORMANCE_AUDIT.md` fixed in
`support-chat` — but it is the largest single prompt payload found in this
audit, and is worth a human eye on real token costs once real clients with
90 days of history exist (see §Follow-up). It retries across two different
models (`openai/gpt-5-mini` then `google/gemini-2.5-flash`) if the first
returns an empty completion, and falls back to a deterministic, clearly
evidence-only summary (never a fabricated clinical read) if both fail —
genuinely honest failure behavior.

`draft-session-note` sends a much smaller window (7 days of check-ins,
capped), and is explicitly labeled in its own system prompt as "a
ready-to-use session note the therapist can edit" — never claiming to be a
finished clinical record on its own. Model: `openai/gpt-5-mini`.

### Check-in flow AI — `converse-checkin`, `generate-checkin-question`,
### `post-checkin-reflection`, `personalize-checkin-next-steps`,
### `reflect-on-checkin`, `pulse-next-step`, `overwhelm-next-step`

All seven check the `"personalization"` consent scope (five via the bare
`getAiConsent`/`consentAllows` pattern with the same "response shape has no
declined marker" comment seen in `tool-entry-next-step`; `converse-checkin`
and `generate-checkin-question` use `requireAiConsent()` directly, since
their response shape already has a natural "no AI, use the deterministic
question" fallback). All seven also rate-limit per user and per IP. Every
one of them has a genuine, working deterministic fallback — `overwhelm-next-step`
and `pulse-next-step` are the clearest examples: fully pre-translated
(15+ languages) static fallback text that reads as supportive without ever
implying a professional read it, used identically whether the cause is "no
API key," "consent declined," "gateway timeout" or "gateway error." None of
the seven's fallback copy makes a clinical, diagnostic or "someone is
reviewing this" claim anywhere — checked explicitly against AGENTS.md's own
rule on this, via a grep for monitoring/review/clinical-verification
language across all seven files, with zero hits.

`generate-focus-insight` is the one outlier in this group on data
provenance, not consent: `goals`, `struggles`, `moodTrend` and `weeklyStats`
all come from the **client request body**, not a server-side DB read — every
sibling function in this list fetches its own context server-side from the
authenticated user's rows. This isn't a security hole (the values are only
ever used as prompt text, never to authorize anything or written back to
any table), but it is a real pattern inconsistency: a client could send
stale, fabricated, or another session's cached `goals`/`struggles` strings
and the server has no way to tell. Not changed here — fixing it means
deciding what `goals`/`struggles` should be re-derived from server-side,
which is a product/data-modelling call, not a narrow safe fix (see
§Follow-up).

### Weekly/daily digests — `generate-weekly-recap`, `generate-weekly-discoveries`,
### `generate-daily-reflection`, `generate-focus-insight`, `generate-focus-plan`,
### `generate-reflection-prompts`

`generate-weekly-recap` is a cron/service-role batch job (`CRON_SECRET` or
a service-role bearer token, never an ordinary user JWT), so it has no
per-request `checkRateLimit` call — correctly, since the thing a rate limit
protects against (an attacker hammering a public endpoint) isn't the
threat model here. It still checks each user's own consent per-iteration
(`getAiConsent`, with an explicit comment on why `requireAiConsent()`'s
single-request shape doesn't fit a batch loop) and caches by `(client_id,
week_start)` in `weekly_recaps`, skipping generation entirely for anyone
already recapped that week. `generate-weekly-discoveries` does the same
per-user-per-week dedup against `thera_discoveries`, plus an "insufficient
signal" skip (fewer than 5 check-ins and fewer than 3 memory facts) before
ever calling the model.

`generate-daily-reflection` and `generate-focus-insight` have **no caching
at all** — both recompute on every call, rate-limited only by the normal
per-minute `checkRateLimit`, not scoped to "once per day" the way
`progress-insights`/`generate-weekly-recap`/`generate-weekly-discoveries`
are. For a "daily reflection," recomputing per call rather than per day is
a real cost/consistency gap worth a product decision (does the user expect
the same reflection all day, or a fresh one each time they open the
screen?) — flagged, not fixed, since the right answer depends on product
intent this document can't infer from the code alone.

`generate-focus-plan` is the largest function audited (1400+ lines) and
runs up to three separate internal AI calls per request
(`classifyCustomText`, `classifySituation`, `extractConcerns`), all
correctly gated by one `requireAiConsent()` call (line 1448) that executes
before any of the three — confirmed by reading the call order, not assumed.
It uses three different models across those three calls
(`google/gemini-2.5-flash` ×2, `google/gemini-3.6-flash` ×1 with
`reasoning_effort: "none"`) with no apparent reasoning tied to task
complexity — `extractConcerns`, arguably the most demanding of the three
(extracting up to 20 distinct concerns and never collapsing them), uses the
newer model, while `classifySituation`'s single severity/title judgment —
arguably the more safety-relevant of the two remaining calls, since severity
4 drives the safety-plan branch — uses the older one. Not necessarily wrong,
but unexplained, and part of the broader model-inconsistency picture in §6.
Its fallback paths (heuristic severity/title, static safety-plan content)
never fabricate false certainty and are translated per-language up front.

`generate-reflection-prompts` follows the same `getAiConsent`/
`consentAllows("personalization")` pattern as the rest of the check-in
group, rate-limits, and was not found to have any caching or data-size
issue beyond what's already described for its siblings.

## Cross-cutting findings

**1. Consent gating.** Of the 20 functions named in the task brief plus
`_shared/moment-writing.ts`, exactly one — `recommend-regulation` — had no
AI-consent check of any kind before this pass, despite sending the same
class of personal context (recent mood/stress, coping patterns, optional
free text) to the AI gateway as its closest sibling, `tool-entry-next-step`,
which does check. Every other function checks one of the four scopes
(`"ai"`, `"personalization"`, `"memory"`, `"therapist_sharing"`) before its
AI call, and in every case the scope chosen matches what AGENTS.md and the
surrounding code comments say it should be: broad `"ai"` for Thera chat
itself, `"memory"` for fact extraction, `"therapist_sharing"` for anything a
therapist will see, `"personalization"` for everything else. One soft
inconsistency beyond the fixed gap: `analyze-conversation` uses
`"personalization"` where its only close sibling for "read a chat transcript,
infer emotional state" (none — it's unique in this set) gives no obvious
comparison; flagged in its own subsection above as a question for whoever
owns consent-scope semantics, not changed here. Outside the task's named
list, a spot-check of `generate-ai-insights`, `spiral-chat` and
`build-support-path` (other AI-calling, client-personal-data functions this
audit's own gateway grep surfaced) found all three already gate consent
correctly; `founder-copilot-briefing` (founder-only aggregate business
metrics) and `review-therapist-application` (admin-only, processes
*therapist applicant* data, not a client's) correctly have no client
AI-consent check because neither processes a consenting client's personal
content at all — confirmed by reading what table each reads, not assumed
from the function name.

**2. What data gets sent.** No function in this audit sends an unbounded
read to the AI gateway in the way `support-chat`'s `chat_messages` history
did before its (not-yet-merged) fix — every other context-building query
found here already has a `.limit()`, a date-window `.gte()`, or both.
`generate-session-prep` is the one function worth a second look on pure
*volume*, not boundedness: 90 days × up to 90 check-ins + 50 Moments + 60
tool entries, each row capped individually but the total assembled into one
JSON object with no overall size ceiling. Everything else sends either a
handful of capped rows, aggregated numbers (averages, trend labels, tag
counts), or short free-text snippets already capped at 200-400 characters —
genuinely minimal for what each function needs, not more. One data-
*provenance* inconsistency, not a size one: `generate-focus-insight` trusts
client-supplied `goals`/`struggles`/`weeklyStats` instead of re-deriving them
server-side the way every sibling function does.

**3. Rate limiting and caching.** All 20 functions the task named have
`checkRateLimit` coverage except `generate-weekly-recap`, which is correctly
cron/service-role-gated instead (no ordinary user JWT can reach it, so a
per-request rate limit protects against a threat that doesn't apply here).
This means the AI-calling subset of the ~97 edge functions is at or near
100% rate-limited, meaningfully higher than `PERFORMANCE_AUDIT.md` §6's
whole-codebase figure of 67/97 — consistent with AI calls being the
functions most deliberately protected against cost/abuse, which is the
right priority even if the rest of the codebase hasn't caught up. On
caching: three functions cache against real recomputation —
`progress-insights` (per-user-per-day, with a content hash so a day's cache
is invalidated the moment new evidence appears, not just time-based),
`generate-weekly-recap` and `generate-weekly-discoveries` (both
per-user-per-week). Every other AI-calling function recomputes from
scratch on every call, rate-limited only per-minute/per-hour. For
`generate-daily-reflection` in particular — a function literally named
"daily" — recomputing on every open rather than once per day is a real,
specific gap worth a product call (see Follow-up).

**4. Failure/fallback behaviour.** This is the strongest dimension across
the whole set. A grep for monitoring/review/clinical-verification language
(`monitored`, `reviewed by a (clinician|therapist|professional)`,
`clinically (reviewed|verified)`, `licensed`, etc.) across every check-in,
digest, Toolkit and session-prep function in this audit returned zero
hits. Every fallback found — `overwhelm-next-step`'s and `pulse-next-step`'s
pre-translated static plans, `tool-entry-next-step`'s generic "saved,
noticing this is real work" line, `generate-daily-reflection`'s honest
`source: "fallback"`/`"error_fallback"` marker, `generate-session-prep`'s
deterministic evidence-only summary, `recommend-regulation`'s pre-written
breathing steps — degrades to something warm and generic, never something
that invents specificity the model didn't actually produce or implies a
human reviewed it. The one place this matters most, Thera chat's crisis
handling in `support-chat`, bypasses the model's own discretion entirely in
favour of a fixed, deterministically-triggered script, which is the
correct call for a safety-critical path.

**5. The `_shared/moment-writing.ts` claim.** AGENTS.md's claim —
"moment/tool writing reaches AI prompts only through
`_shared/moment-writing.ts` so every feature reads it the same way" — holds
**for what the module actually covers**, which is narrower than its name
suggests: it only ever reads `user_tool_entries`, never `captured_moments`
(the Moments feature's own table). Exactly five functions import it
(`support-chat`, `converse-checkin`, `generate-checkin-question`,
`generate-focus-plan`, `progress-insights`), and all five use it the same
way — no ad hoc duplicate of its query or its text-extraction logic exists
anywhere else that was found. Three other AI-calling functions read
`user_tool_entries` directly rather than through the module
(`generate-ai-insights`, `generate-weekly-recap`, `update-intelligence-profile`)
but none of them is a violation: all three select only `id` or `tool_type`/
`created_at` — counts and metadata, never `entry_data`'s free text — so
none of them is doing the job this module exists to do, just a different,
aggregate one. `generate-session-prep` is the one real exception worth
naming explicitly: it reads both `captured_moments` and `user_tool_entries`
(including `entry_data`'s actual free text) directly, with its own
`is_shared_with_therapist` filter, rather than through
`_shared/moment-writing.ts`. This isn't a bug in the sense AGENTS.md's rule
is trying to prevent — `moment-writing.ts` has no sharing-consent filter at
all and was never built for a therapist-facing use case — but it does mean
the rule as written is not literally true today ("only through
`_shared/moment-writing.ts`"), and it means `captured_moments` content has
no shared module at all if a future client-facing (not therapist-facing)
feature wants it. Worth either narrowing AGENTS.md's wording to say
explicitly what the module does and doesn't cover, or extending the module
to also handle the therapist-sharing-filtered case — a product/architecture
call, not something this pass changed unprompted.

**6. Model/provider consistency.** There is no single model shared across
"the AI experience" — seven distinct models were found in active use across
the 20 named functions: `google/gemini-3-flash-preview` (`support-chat`,
`post-checkin-reflection`, `generate-focus-insight`),
`google/gemini-2.5-flash-lite` (`analyze-conversation`),
`google/gemini-3.1-flash-lite` (`extract-memory-facts`, `converse-checkin`,
`personalize-checkin-next-steps`, `generate-weekly-discoveries`),
`google/gemini-2.5-flash` (`tool-entry-next-step`,
`generate-checkin-question`, `reflect-on-checkin`, `pulse-next-step`,
`overwhelm-next-step`, `generate-weekly-recap`, `generate-daily-reflection`,
`generate-reflection-prompts`, two of `generate-focus-plan`'s three calls,
and `generate-session-prep`'s fallback model),
`google/gemini-3.6-flash` (`generate-focus-plan`'s third call only),
`openai/gpt-6-astra` (`progress-insights`), and `openai/gpt-5-mini`
(`recommend-regulation`, `draft-session-note`, `generate-session-prep`'s
primary model). This spans two different model families (Gemini and GPT)
and, within Gemini alone, four different generations/tiers, with no
documented reasoning anywhere in the code for which function gets which —
it reads as each function having picked whatever model was current or
convenient when it was built, not a deliberate per-task choice. The one
place this is explicitly deliberate is `generate-session-prep`'s two-model
retry chain (`gpt-5-mini` → `gemini-2.5-flash` on an empty completion),
which is a real resilience pattern, not drift. This matters beyond
aesthetics: different models carry different latency, cost-per-token and
failure-mode characteristics, so "the AI experience" is not one experience
today — it's at least seven, with cost and latency varying by which screen
a user happens to be on, not by any visible design intent. Not something
this pass can safely "fix" (picking a model is a product/cost decision, not
a bug fix) — recorded as the clearest Follow-up item in this document.

## Fixed in this pass

- **`supabase/functions/recommend-regulation/index.ts` had no AI-consent
  check at all** — the one real, verifiable gap this audit found (see
  above). The parallel third-party/API security review covering this same
  codebase independently found and fixed the identical gap, in the same
  function, for the same reason (personal check-in/profile data reaching
  the AI gateway with no consent check), while this audit was still in
  progress. Rather than carry two competing fixes for one bug, the code
  change lives in that review's own PR instead of here — this document
  still records the finding on its own terms (it's this audit's six
  dimensions that surfaced it), but applies no code change of its own.

## Not fixed here — follow-up list

For a human with product authority and/or live AI-gateway access to decide,
roughly in the order raised above:

1. Decide whether `analyze-conversation`'s `"personalization"` consent scope
   (narrower than `support-chat`'s `"ai"` for a conceptually similar "read
   what was said, infer something about it" job) is intentional, and if so,
   document why — currently unexplained in the code.
2. `generate-session-prep`'s per-call prompt size (up to 90 check-ins + 50
   Moments + 60 tool entries over 90 days, individually capped but not
   capped in aggregate) is worth a real token-cost measurement once real
   clients accumulate that much history — this sandbox has no way to
   measure actual token counts or dollar cost.
3. `generate-focus-insight` trusts client-supplied `goals`/`struggles`/
   `weeklyStats` instead of re-deriving them server-side like every sibling
   function does. Not a security hole today (never used for authorization,
   never written back to a table) but a product/data-modelling decision on
   whether it should match the rest of the codebase's pattern.
4. `generate-daily-reflection` and `generate-focus-insight` have no
   per-day caching, unlike `progress-insights`/`generate-weekly-recap`/
   `generate-weekly-discoveries`. Worth a product decision: should a "daily"
   reflection stay the same across a day's repeat opens, the way the weekly
   digests already do for their own cadence?
5. `_shared/moment-writing.ts`'s scope (only `user_tool_entries`, never
   `captured_moments`) vs. AGENTS.md's "only through moment-writing.ts"
   wording — either narrow the documented claim to match what the module
   actually does, or extend the module to also serve a therapist-sharing-
   filtered read of `captured_moments`, so `generate-session-prep` isn't the
   only place that logic lives.
6. The seven-model spread across 20 functions (§6) has no documented
   rationale anywhere in the code. Worth a deliberate pass — by whoever owns
   AI cost/quality tradeoffs, with live gateway access to actually compare
   model behaviour — to decide which functions genuinely need a stronger
   model and which are using one by accident of when they were last touched,
   rather than this document guessing at the right answer from the outside.
