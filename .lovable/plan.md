
## Issues Found

All findings are in `Auth.tsx`. No new issues in `Onboarding.tsx`, `GettingStartedChecklist.tsx`, or `AppTour.tsx`.

---

### Issue 1 — `syncQuestionnaireToProfile` is defined but never called (data loss)

`Auth.tsx` lines 166–192 define `syncQuestionnaireToProfile(userId)`. It reads questionnaire data from localStorage and writes it to the `profiles` table. This function is **never invoked** anywhere in the file — not after signup success, not in the auth redirect `useEffect`, nowhere.

This means every user who completes `/questionnaire` before signing up loses all their responses. The data sits in localStorage and never reaches the database.

**Fix**: Call `syncQuestionnaireToProfile(user.id)` inside the signup success branch (after `track({ eventName: 'signup_completed' })`), passing the new user's ID from the signup result.

The `signUp` function returns `{ error, data? }` — we need to extract the user ID from the result. Looking at line 265: `const { error } = await signUp(email, password)` — we need to also destructure `data` so we can access the user ID.

---

### Issue 2 — `questionnaireResponses` state is loaded but never used (dead state)

`Auth.tsx` line 73 declares `const [questionnaireResponses, setQuestionnaireResponses] = useState<QuestionnaireResponses | null>(null)`.
Line 106 sets it from localStorage. But `questionnaireResponses` is **never read** anywhere in the JSX or any other function. The state exists purely to hold data that is never consumed. `syncQuestionnaireToProfile` reads directly from localStorage anyway, so this state serves no purpose.

**Fix**: Remove the `questionnaireResponses` state variable and the `setQuestionnaireResponses(JSON.parse(stored))` line. The localStorage reading is already handled directly inside `syncQuestionnaireToProfile`. Keep the rest of the `useEffect` that handles `REFERRAL_CODE_KEY`.

---

### Issue 3 — `QuestionnaireResponses` interface defined twice (duplicate)

The interface `QuestionnaireResponses` is defined inline in `Auth.tsx` (lines 22–30) AND also in `PreAuthQuestionnaire.tsx` and `PreSignupQuestionnaire.tsx`. The one in `Auth.tsx` has extra fields (`copingPatterns`, `intensityLevel`, `supportPreference`, `energyLevel`, `additionalContext`) that the other two lack. This inconsistency means the shape being synced to the DB may not match what was actually collected. Since `Auth.tsx`'s interface is only used by `syncQuestionnaireToProfile` reading raw localStorage, it should match exactly what `PreAuthQuestionnaire` stores. The mismatch means optional fields may be written as `undefined` to the DB.

**Fix**: The `QuestionnaireResponses` interface in `Auth.tsx` can stay as-is since it's used only by `syncQuestionnaireToProfile` which does a `JSON.parse` — extra fields that aren't in the stored object will just be `undefined` and the supabase update will ignore them. No structural fix needed, but the dead state removal (Issue 2) still applies.

---

## Plan

### Files to change

| File | Change |
|---|---|
| `src/pages/Auth.tsx` | 1. Remove dead `questionnaireResponses` state + its setter in the `useEffect`. 2. In the signup success branch, destructure user ID from `signUp()` result and call `syncQuestionnaireToProfile(newUserId)`. |

### Exact changes

**Remove dead state** (lines 72–73): Delete `const [questionnaireResponses, setQuestionnaireResponses] = useState<QuestionnaireResponses | null>(null);`

**Remove dead setter** in the questionnaire `useEffect` (line 106): Delete `setQuestionnaireResponses(JSON.parse(stored));` — keep the `try/catch` block but only keep the catch cleanup.

**Fix signup handler** (line 265): Change `const { error } = await signUp(email, password)` to `const { error, data } = await signUp(email, password)` and after `track({ eventName: 'signup_completed' })` add:
```ts
if (data?.user?.id) {
  await syncQuestionnaireToProfile(data.user.id);
}
```

No DB migrations needed. No new dependencies.
