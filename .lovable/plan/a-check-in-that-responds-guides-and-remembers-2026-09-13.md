# A check-in that responds, guides, and remembers

## Goal
Make the check-in feel stable and personal from the first question through the recommended actions, Thera or therapist support, History, and Progress. Rework Tools, Skills, and Library so people can describe what they need, receive clear recommendations, save both the item and the need behind it, or simply explore.

## Plan

### 1. Stop the opening question from changing underneath the user
- Show a calm loading state until the first personalized question is ready, with a fast deterministic fallback only if the AI request fails or exceeds the allowed wait.
- Once a question is visible, lock it for that turn; a late AI response must never replace text the person is already reading or answering.
- Keep every later question grounded in current focus areas, the conversation so far, recent progress, local time, and the person’s own words.

### 2. Make “What may help now” genuinely specific
- Generate recommendations from every concern identified in the completed conversation, current intensity, time of day, actions that helped before, and actions already tried without benefit.
- Require at least one useful action for every concern the person raised; do not impose an arbitrary three-action limit when more concerns need coverage.
- Mix suitable real-life actions with relevant Theralink tools, skills, reads, Thera, and therapist support. Explain briefly why each recommendation fits what the person said.
- Validate all routes and provide a safe fallback recommendation when AI is unavailable.

### 3. Improve the Thera and therapist handoffs
- Replace the report-like Thera opener with a warm, natural opening that acknowledges the main feeling or concern, avoids repeating raw fields, and begins with one helpful question.
- Keep the completed check-in context private and attached to the conversation so the person does not need to repeat themselves.
- Make “Talk with a therapist” open the correct connected-therapist conversation when available; otherwise take the person to the therapist finder, never to Thera.

### 4. Make the check-in plan return and finish correctly
- Every routed recommendation will register its source check-in before opening.
- Back, cancel, and completion from a suggested tool, skill, read, or exercise will return to the exact saved step list with completed items marked.
- Keep the plan available while unfinished, but permanently clear every return banner and active-plan marker after “Done for today” or “Come back tomorrow.” It must not reappear on another screen afterward.
- Test browser back, in-app back, direct completion, repeated actions, refresh, and leaving the app idle.

### 5. Reorganize Tools, Skills, and Library around the person’s need
- Add a shared opening choice on all three entry pages:
  - **Help me find something:** describe what is happening or choose a common need.
  - **Explore everything:** open the organized catalogue without answering.
- Use AI to recommend a small cross-library set, clearly separated into **Try now**, **Practise**, and **Read/learn**, with time and purpose visible before opening.
- Keep each catalogue understandable when exploring: plain-language groups, search, useful filters, and a clear distinction between quick support, repeatable skills, and longer learning.
- Add Save for later to recommended tools, skills, and reads. Saving will also remember the need the person described so future suggestions improve, while allowing either saved item or remembered need to be removed.
- Open every entry page and detail at the top on forward navigation; preserve the correct position only when returning with Back.

### 6. Make Check-in History feel like a meaningful record
- Keep check-ins visually and structurally distinct from journal entries, reflections, and evening rituals.
- Give each check-in card a specific title or short grounded takeaway drawn from that conversation, rather than relying on generic score labels.
- Show the feeling band, concerns discussed, what was suggested, what was completed, and whether it helped without turning the card into a dense report.
- Keep the full transcript and saved plan in the check-in reader, with safe links back to relevant completed or saved actions.

### 7. Tighten Progress into a personal mental-wellbeing record
- Keep the existing sequence but make each section evidence-led and specific:
  1. **What’s changing:** current period versus the person’s own previous period, with the concerns involved.
  2. **Patterns:** recurring feelings, situations, body signals, and times of day, using human wording and cautious confidence labels.
  3. **What helps:** connect completed actions and feedback to the concern or focus area they helped.
  4. **Your focus:** show current saved focus areas and what has changed around them.
  5. **Your journey:** a concise linked timeline of check-ins, rituals, reflections, tools, skills, and completed actions.
  6. **Month in review:** replace generic averages with a private, shareable summary of meaningful changes, recurring concerns, and evidence-backed supports.
- Use existing saved information only; do not make diagnostic claims or imply causation from simple co-occurrence.
- Replace the single-color rhythm with accessible semantic day states: green for comparatively good/steady check-ins, yellow for mixed days, red for harder days, and neutral for saved activity without enough mood information. Include text/tooltips so colour is never the only signal.

## Technical details
- Extend the existing check-in conversation and recommendation functions rather than creating a second plan system.
- Preserve complete conversation context and concern coverage in the saved check-in; validate recommendation outputs and permitted routes server-side.
- Reuse the current return-to-plan utilities, but consolidate their completion/clearing behavior so the active-plan banner and step-return state cannot disagree.
- Reuse existing saved-work and memory tables where their ownership rules fit; add only the smallest protected storage needed for cross-library saved recommendations and remembered needs.
- Keep every read/write scoped to the signed-in person. Therapist handoffs must use existing accepted relationships and secure conversation rules.
- Replace raw slugs with the project’s existing human label maps throughout History and Progress.
- Use shared scroll handling consistently across Tools, Skills, Library, and their detail views.

## Verification
- Run focused tests for locked questions, concern-complete AI recommendations, fallback behavior, Thera opener content, therapist routing, step return, and permanent plan clearing.
- Verify Tools, Skills, and Library in both recommendation and Explore modes, including Save for later, remembered needs, removal, filters, and top-of-page behavior.
- Verify History separation and Progress output with sparse, mixed, and long-running records; confirm green/yellow/red/neutral day states and non-colour labels.
- Complete an authenticated mobile and desktop journey: check-in → recommendations → each destination → Back → completion feedback → Thera → therapist → History → Progress.
