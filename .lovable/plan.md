## Three Fixes: Questionnaire Continue Bug, First-Time User Onboarding Tour & Org Deletion

---

### Fix 1 — "Continue" blocked after typing in "Tell us more"

**Root cause** in `src/components/onboarding/PreSignupQuestionnaire.tsx`:

`canProceed()` only checks if a regular option has been selected from the list:

```ts
const canProceed = () => {
  if (currentQuestion.isOpenText) return true;     // ← only the last open-text step
  const current = getCurrentValue();
  if (Array.isArray(current)) return current.length > 0;
  return current !== '';
};
```

When a user **only** types in the "Something else" box (without selecting any chip), `current` (i.e. `intentReasons` or `supportGoals`) is still an empty array, so `canProceed()` returns `false` and the button stays disabled — even though the user has typed a meaningful response.

**Fix**: Update `canProceed()` to also return `true` when:

- The "Something else" textarea is open **and** has content (`customResponses[currentQuestion.id]?.length > 0`)

This is a one-line change in the condition:

```ts
const canProceed = () => {
  if (currentQuestion.isOpenText) return true;
  // Custom "Something else" text counts as a valid response
  if (showCustomInput[currentQuestion.id] && responses.customResponses[currentQuestion.id]?.length > 0) return true;
  const current = getCurrentValue();
  if (Array.isArray(current)) return current.length > 0;
  return current !== '';
};
```

**File**: `src/components/onboarding/PreSignupQuestionnaire.tsx` — 3-line change only.

---

### Fix 2 — First-Time User Feature Tour

**Options for onboarding new users** (my recommendation is a combination of A + C):

**Option A — Spotlight/Arrow Tour (your suggestion)** ✓ Recommended
A sequential walkthrough that highlights each UI element with an arrow pointer and tooltip. Appears only once (stored in `localStorage`). User clicks "Next" to advance, "Skip" to dismiss. This is the most effective for feature discovery.

**Option B — Contextual tooltips on hover**
Subtle "?" icons next to each feature label. Always visible, not just first-time. Less intrusive but users may never click them.

**Option C — Animated welcome checklist** ✓ Recommended as companion
A collapsible floating card ("Get started — 4 steps") that lists key actions (Do your first check-in, Try the AI chat, Explore skills, etc.). Persists until all items are checked off. Less overwhelming than a full tour and users can return to it.

**Option D — Video walkthrough modal**
A short embedded video. High production cost, harder to maintain as the app evolves.

**My recommendation**: Implement **Option A (spotlight tour)** as the primary mechanism + **Option C (getting-started checklist)** as a persistent fallback for users who skip the tour. This matches what high-retention apps like Notion, Linear, and Intercom use. 

#### Implementation Plan for Option A — Spotlight Tour

**New component: `src/components/onboarding/AppTour.tsx**`

A lightweight tour system (no external library needed — built with Framer Motion and a portal overlay):

- 8–10 steps covering: Dashboard, Check-in, AI Chat, Skills/Grounding, Journal, Circles, Settings, Therapist search
- Each step: target element ID, title, description, arrow direction
- Overlay with a "hole" cut out around the highlighted element using `box-shadow: 0 0 0 9999px rgba(0,0,0,0.5)`
- Arrow pointer drawn with CSS + a tooltip card
- Stored dismissal in `localStorage` as `theralink_tour_completed`

**Steps defined:**

1. Dashboard overview — "This is your home base"
2. Check-in button — "Log how you're feeling daily"
3. AI Chat (Thera) — "Talk to Thera anytime, 24/7"
4. Skills section — "Grounding tools when you need them"
5. Journal — "Write freely, privately"
6. Circles — "Connect with group support sessions"
7. Bottom nav (mobile) / Side nav — "Navigate the app"
8. Settings — "Customise your experience"

**New component: `src/components/onboarding/GettingStartedChecklist.tsx**`

- Floating bottom-right card (collapsible)
- 5 tasks: first check-in, first AI chat, explore skills, complete profile, join a circle
- Each checks off automatically when the relevant action is taken (using existing data: check-ins count, chat history, etc.)
- Dismissible permanently via localStorage
- Only shown for users whose account is < 7 days old OR hasn't completed all 5 items

**Integration**: Both components are added to the `Dashboard` layout (already the main landing page), rendered conditionally based on localStorage flags. Implement option A and C

---

### Fix 3 — Allow Enterprise Org Admins to Delete Their Organization

**Where**: `src/components/enterprise/OrgSettingsTab.tsx` — add a "Danger Zone" section at the bottom (same pattern as the user account deletion in Settings).

**What it does**:

1. Shows a red-bordered "Danger Zone" card with a "Delete Organization" button
2. Clicking opens an `AlertDialog` confirmation: user must type the org name to confirm
3. On confirm:
  - Calls a new edge function `delete-organization` (or uses the existing Supabase client directly with admin permissions)
  - Deletes: `organization_members`, `organization_licenses`, `org_invite_codes`, then `organizations` row
  - Clears `profiles.organization_id` for all members (the existing trigger handles this via cascade)
  - Redirects admin to `/dashboard` with a toast "Organization deleted"

**Security**: Only shown when `isAdmin === true`. The edge function verifies the requester is an admin of the org via a DB query before deleting.

**New edge function**: `supabase/functions/delete-organization/index.ts`

- Verifies `auth.uid()` is an admin of the org
- Runs deletion in order: members → licenses → invite_codes → org
- Returns `{ success: true }`

**Files changed**:

- `src/components/enterprise/OrgSettingsTab.tsx` — Add Danger Zone UI + AlertDialog
- `supabase/functions/delete-organization/index.ts` — New edge function

---

### Summary of All Changes


| File                                                    | Change                                       | Feature         |
| ------------------------------------------------------- | -------------------------------------------- | --------------- |
| `src/components/onboarding/PreSignupQuestionnaire.tsx`  | Fix `canProceed()` to include custom text    | Bug Fix         |
| `src/components/onboarding/AppTour.tsx`                 | **New** — spotlight tour component           | First-time tour |
| `src/components/onboarding/GettingStartedChecklist.tsx` | **New** — floating checklist card            | First-time tour |
| `src/pages/Dashboard.tsx`                               | Mount `AppTour` + `GettingStartedChecklist`  | First-time tour |
| `src/components/enterprise/OrgSettingsTab.tsx`          | Add Danger Zone + delete confirmation dialog | Org Deletion    |
| `supabase/functions/delete-organization/index.ts`       | **New** — secure org deletion edge function  | Org Deletion    |
