
## AI Conversation Flow + Email Unsubscribe + Admin Feature Grants

### Overview — Four Features in One Plan

1. **Structured AI flow**: Conversation → Emotional analysis card → Suggested actions → Therapist escalation prompt
2. **Email unsubscribe**: One-click unsubscribe link in re-engagement emails
3. **Admin: Grant premium features to specific users** without changing their role

---

### Feature 1 — Structured AI Conversation Flow

#### How It Works

After the AI responds, a post-message pipeline runs silently in the backend and returns structured metadata alongside the streamed text. The chat UI then renders a contextual card below the assistant's message.

**Flow:**

```text
User sends message
     ↓
AI streams conversational reply  ← (unchanged, no delay)
     ↓
After stream completes, a second lightweight call analyzes the exchange
     ↓
Returns structured JSON:
  { emotion: string, intensity: 1–10, suggestions: string[], shouldEscalate: boolean }
     ↓
UI renders:
  [Emotional Analysis Badge] e.g. "Feeling: Anxious (7/10)"
  [Suggested Actions] e.g. "Try box breathing", "Log this in your journal"
  [Therapist Escalation] — only shown if shouldEscalate is true
```

**The analysis call** runs after the stream is done (non-blocking). It sends the last 4 messages to the same AI gateway using a short, deterministic prompt that returns JSON only. This is cheap and fast (~300ms).

**Escalation trigger:** if `shouldEscalate = true` (AI detects persistent distress, hopelessness, or escalating crisis language over multiple turns), show a soft nudge: "It sounds like you might benefit from speaking with a real therapist. [View available therapists →]"

**Suggested actions** are drawn from the app's own features:
- "Practice a grounding skill" → links to `/skills`
- "Log how you're feeling" → opens check-in
- "Try a breathing exercise" → direct skill
- "Write about it in your journal" → `/journal`

#### Technical Changes

**`supabase/functions/support-chat/index.ts`**
- Add a new `/analyze` sub-route (or a new function `analyze-conversation`) that accepts the last N messages and returns a JSON object: `{ primaryEmotion, intensity, suggestions, shouldEscalate, escalationReason }`
- New edge function: `supabase/functions/analyze-conversation/index.ts`

**`src/hooks/useSupportChat.ts`**
- After streaming completes, fire a non-blocking `analyzeConversation()` call
- Store the result as `lastAnalysis: ConversationAnalysis | null` in the hook state

**`src/components/support/ChatMessage.tsx`**
- Accept optional `analysis` prop
- When present on the last assistant message, render the analysis card below the message content

**New component: `src/components/support/ConversationInsightCard.tsx`**
- Shows: emotion badge, intensity bar, 2–3 suggested action buttons, optional therapist escalation banner
- Clean, subtle design — doesn't distract from the conversation

---

### Feature 2 — Email Unsubscribe

#### How It Works

Each re-engagement email will include a unique, signed unsubscribe link. Clicking it sets `reengagement_email_unsubscribed = true` on the user's profile — no login required.

**Unsubscribe URL:** `https://theralinkapp.lovable.app/unsubscribe?token=<signed_token>`

The token is a base64-encoded `userId + timestamp` pair, verified by the edge function using HMAC.

#### Technical Changes

**Database migration**
- Add `reengagement_email_unsubscribed boolean DEFAULT false` to `profiles` table

**`supabase/functions/send-reengagement-email/index.ts`**
- Skip users where `reengagement_email_unsubscribed = true`
- Generate a signed unsubscribe token per user
- Replace the "just let us know" placeholder with a real `<a href="...">Unsubscribe</a>` link

**New edge function: `supabase/functions/unsubscribe-reengagement/index.ts`**
- Accepts `?token=` query param
- Validates token (no auth required — public endpoint)
- Updates `profiles.reengagement_email_unsubscribed = true`
- Returns a friendly HTML confirmation page

**New page: `src/pages/Unsubscribe.tsx`** (optional — the edge function can return HTML directly, no React page needed)

**Route** in `src/App.tsx`: `/unsubscribe` → calls the edge function or displays confirmation

---

### Feature 3 — Admin: Grant Premium Features to Selected Users

#### How It Works

Admins can grant a specific user "complimentary premium" access without changing their role. This is stored in a new `user_feature_grants` table. The subscription context checks this table and treats the user as premium.

#### Database Migration

```sql
CREATE TABLE public.user_feature_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  granted_by uuid NOT NULL,
  grant_type text NOT NULL DEFAULT 'premium',
  note text,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_id, grant_type)
);

ALTER TABLE public.user_feature_grants ENABLE ROW LEVEL SECURITY;

-- Only admins can manage grants
CREATE POLICY "Admins can manage feature grants"
ON public.user_feature_grants FOR ALL
USING (has_role(auth.uid(), 'admin'));

-- Users can read their own grants (needed for subscription check)
CREATE POLICY "Users can view own grants"
ON public.user_feature_grants FOR SELECT
USING (auth.uid() = user_id);
```

#### `src/lib/subscription-context.tsx`

In `checkSubscription()`, add a parallel query to `user_feature_grants` for the current user. If an active (non-expired) `premium` grant exists, set `hasGrantedPremium = true` and factor it into `isPremium`.

#### `src/components/admin/UserCard.tsx`

Add a "Grant Premium" button next to each user. It opens a small popover with:
- Grant type: `premium` (default)
- Optional expiry date
- Optional note (e.g., "Beta tester", "Support case")
- Confirm / Remove buttons

#### `src/components/admin/UsersTab.tsx`

Pass `onGrantPremium` and `onRevokePremium` callbacks down to `UserCard`.

#### `src/pages/Admin.tsx`

Add `featureGrants` state, fetch from `user_feature_grants`, and implement `handleGrantPremium` / `handleRevokePremium` functions.

---

### Files Changed Summary

| File | Action | Feature |
|------|--------|---------|
| `supabase/functions/analyze-conversation/index.ts` | **New** | AI Flow |
| `src/hooks/useSupportChat.ts` | Edit — call analyze after stream | AI Flow |
| `src/components/support/ConversationInsightCard.tsx` | **New** | AI Flow |
| `src/components/support/ChatMessage.tsx` | Edit — render insight card | AI Flow |
| `src/components/support/SupportChatContainer.tsx` | Edit — pass analysis to last message | AI Flow |
| Database migration | Add `reengagement_email_unsubscribed` to `profiles` | Unsubscribe |
| `supabase/functions/send-reengagement-email/index.ts` | Edit — skip opt-outs, add real link | Unsubscribe |
| `supabase/functions/unsubscribe-reengagement/index.ts` | **New** | Unsubscribe |
| `src/App.tsx` | Edit — add `/unsubscribe` route | Unsubscribe |
| `src/pages/Unsubscribe.tsx` | **New** — confirmation page | Unsubscribe |
| Database migration | New `user_feature_grants` table + RLS | Feature Grants |
| `src/lib/subscription-context.tsx` | Edit — check grants | Feature Grants |
| `src/components/admin/UserCard.tsx` | Edit — add Grant Premium UI | Feature Grants |
| `src/components/admin/UsersTab.tsx` | Edit — pass grant callbacks | Feature Grants |
| `src/pages/Admin.tsx` | Edit — fetch/manage grants | Feature Grants |
