
# Fix: Assessment Completion Failure + Chat Messaging Block

## Issue 1: WHO-5 Assessment Cannot Be Submitted

**Root cause**: The `clinical_assessments` table has a CHECK constraint that only allows `'phq9'` and `'gad7'` as valid `assessment_type` values. `'who5'` is rejected by the database, causing the insert to fail silently.

**Fix**: Database migration to update the CHECK constraint to include `'who5'`.

```sql
ALTER TABLE public.clinical_assessments 
  DROP CONSTRAINT clinical_assessments_assessment_type_check;

ALTER TABLE public.clinical_assessments 
  ADD CONSTRAINT clinical_assessments_assessment_type_check 
  CHECK (assessment_type = ANY (ARRAY['phq9', 'gad7', 'who5']));
```

---

## Issue 2: Chat Input Disabled After First Message (Free Users)

**Root cause**: In `SupportChatContainer.tsx`, the `ChatInput` receives `isLoading={isLoading || !canSend}`. After the first message is sent, `canSend` becomes `false` (free tier limit: 1/day), which disables the entire input with no clear feedback -- the user just sees a greyed-out input.

**Fix**: Separate the loading state from the usage limit state. The input should remain visually interactive but show a clear upgrade prompt when the limit is reached, rather than silently disabling the input.

Changes to `SupportChatContainer.tsx`:
- Pass `isLoading` only (not `!canSend`) as the loading prop to `ChatInput`
- Instead, when `!canSend`, intercept the send action and show a toast/modal explaining the limit, rather than disabling the input entirely
- The `UsageLimitBanner` already renders above the chat -- ensure it's visible when the limit is reached

Changes to `ChatInput.tsx`:
- Add an optional `disabled` prop separate from `isLoading` for usage limits
- When disabled (not loading), show the placeholder text clearly indicating the limit

---

## Files to Modify

| File | Change |
|------|--------|
| Database migration | Add `'who5'` to assessment_type CHECK constraint |
| `src/components/support/SupportChatContainer.tsx` | Fix `isLoading` prop to only reflect actual loading, not usage limits |

## No Other Files Needed

The `UsageLimitBanner` already handles the upgrade prompt UI. The chat input just needs to stop conflating "loading" with "limit reached".
