## Issues to Address

There are 6 distinct problems to fix across 3 categories:

---

### 1 — Black shadow over header (image reference)

The `AppTour` component renders `rgba(0,0,0,0.6)` as a full-screen overlay backdrop with a clipPath cutout. When the tour activates, this dark overlay sits over the entire screen including the THERALINK header + top navigation. Even though `pointer-events: none` was set on the outer wrapper in a prior fix, the dark background visual still covers the top menu and logo, making it appear "shadowed."

**Fix**: In `AppTour.tsx`, on the backdrop `div` that carries `background: rgba(0,0,0,0.6)`, add `pointerEvents: 'none'` directly to it as well (currently it has `onClick={dismiss}` which re-enables pointer events on that element). More importantly, clip the dark backdrop to start below the header height (approximately 65px) so the header always stays fully visible and unshadowed. Alternatively, reduce the dark overlay opacity on the header area specifically using a gradient instead of flat `rgba(0,0,0,0.6)`.

Simplest robust fix: change the overlay backdrop from a solid dark fill to a `background: linear-gradient(transparent 65px, rgba(0,0,0,0.55) 65px)` so the header row is always clear. Also remove `onClick={dismiss}` from the backdrop div since `pointerEvents: none` is set on the parent anyway.

---

### 2 — "What brings you here" questionnaire should be customizable

Currently, the `PreSignupQuestionnaire` has hardcoded questions (`QUESTIONS` array at the top of the file). The questions and options are static strings.

**What "customizable" means in context**: The questions should be editable by the platform admin — but building a full admin question editor is a separate large feature. The practical interpretation here is:

- Make the questions more **personalized/adaptive** — e.g., when a user selects "Feeling anxious" on Q1, Q2 dynamically tailors its suggestions.
- Add an **admin-editable config** approach: move the QUESTIONS array to a config file (`src/config/questionnaireConfig.ts`) so it's easy to modify without touching component logic. Mark the questions with types so they can later be pulled from a DB.

Also: the current first question is "What brought you here today?" The user says it should be customizable. We'll extract all question text/options to a config file and make the question text easily editable — the simplest and most useful step.

---

### 3 — High mental risk → redirect to Get Help (Issue 5)

Currently risk detection exists in:

- `CheckIn.tsx` — crisis keywords + low mood/high stress trigger a modal and then navigate to `/get-help` ✅
- `DumpPhase.tsx` (spiral) — detects crisis content and passes `hasCrisisContent` flag up ✅
- `ConversationInsightCard.tsx` — shows an escalation banner but only redirects to `/therapists`, NOT `/get-help` ❌
- **Missing**: The AI support chat (`SupportChatContainer.tsx`) has analysis from `ConversationInsightCard` with `shouldEscalate` field but no automatic redirect to `/get-help` for high-risk language

**Gaps to fix**:

**Gap A**: `ConversationInsightCard.tsx` — when `shouldEscalate === true` AND the `escalationReason` contains high-risk language (suicidal/self-harm), change the escalation banner to direct users to `/get-help` instead of `/therapists`, with an urgent styled banner.

**Gap B**: `useSupportChat.ts` / `SupportChatContainer.tsx` — after a message is sent, scan the user's message (client-side) for `CRISIS_KEYWORDS`. If detected, immediately show an interruptive modal/banner pointing to `/get-help` before the AI response arrives. This is client-side keyword detection (same `CRISIS_KEYWORDS` list already exported from `spiral-v2/types.ts`).

**Gap C**: `PreSignupQuestionnaire.tsx` — on Question 1 (intent), if user selects "Feeling out of control" or types something in "Something else" containing crisis keywords, the safety note at the bottom (currently small grey text) should become a prominent warning banner with a direct "Get Help Now" button.

---

### 4 — Clinical responsibility & crisis process clarity (Issue 5 detailed)

Add a visible **Crisis Response Protocol notice** in two places:

1. On the `/support-chat` page header — small persistent text "If you're in crisis, [Get Help Now →]" always visible (this partially exists as a ghost button, but needs to be more prominent for high-risk users)
2. In `ConversationInsightCard.tsx` — upgrade the escalation banner for true crisis content (suicidal/self-harm keyword detected in `escalationReason`) to show a red destructive banner with emergency numbers, not just "speaking with a therapist might help"

---

### 5 — Confidentiality, data protection, Terms & Conditions (Issue 7)

Currently there's only a Privacy Policy at `/privacy-policy`. There is **no Terms of Service page**. The user needs:

1. A **Terms of Service / Terms & Conditions** page at `/terms` — covering:
  - Platform scope (not therapy, not crisis)
  - Data handling summary (references Privacy Policy)
  - Clinical responsibility disclaimer (platform is not a clinical service)
  - User responsibilities
  - Mental health data sensitivity notice
  - Limitation of liability
2. Links to both `/privacy-policy` and `/terms` added in:
  - Auth signup form footer
  - Onboarding eligibility step
  - App footer / settings area

Let all clients connected to therapists be viewable by the the therapist in the therapist console. Once a client has been removed by their therapist make sure they are actually removed. When a user accepts the invitation request by a therapist they should be a place where they should be a dashboard for them to relate. And every sectiom that has to do with selecting client like assignment and all must show all clients connected to the therapist

---

### Files to change


| File                                                   | Change                                                         |
| ------------------------------------------------------ | -------------------------------------------------------------- |
| `src/components/onboarding/AppTour.tsx`                | Fix overlay gradient — no shadow over header                   |
| `src/config/questionnaireConfig.ts`                    | New: extracted question config for easy customization          |
| `src/components/onboarding/PreSignupQuestionnaire.tsx` | Use config file + improve crisis detection on Q1               |
| `src/components/support/ConversationInsightCard.tsx`   | Crisis escalation → `/get-help` with urgent banner             |
| `src/components/support/SupportChatContainer.tsx`      | Client-side crisis keyword detection → immediate warning modal |
| `src/pages/Terms.tsx`                                  | New: Terms of Service page                                     |
| `src/pages/Auth.tsx`                                   | Add Terms + Privacy links on signup                            |
| `src/App.tsx`                                          | Register `/terms` route                                        |
| `src/pages/Onboarding.tsx`                             | Add Terms link in eligibility step                             |
