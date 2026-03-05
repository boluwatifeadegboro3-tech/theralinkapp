
## Four Issues to Fix

### Issue 1 — Screen freeze on open
The freeze happens because `Auth.tsx` line 335 has a loading guard:
```tsx
if (authLoading || (user && profile?.onboarding_completed && mode !== 'update-password')) {
  return <div>Loading...</div>
}
```
When `authLoading` is true AND the user is not yet loaded, this renders an indefinite spinner if Supabase session check takes time. The console also shows `LanguageSelector` and `TheralinkLogo` are not using `React.forwardRef()` — these are warnings but not the freeze cause. The real freeze is the `PreSignupQuestionnaire` being shown immediately on signup mode, blocking the form. 

Fix: add a `mode === 'signup'` check so the questionnaire only shows when explicitly needed (not on initial render), and ensure the loading state resolves cleanly.

Actually, looking again: the `showQuestionnaire` flag starts as `false`, and in `handleModeChange` when switching to `signup` it sets `showQuestionnaire = true` — but only if `!questionnaireResponses`. The questionnaire prevents the signup form from showing at all until completed. When the user first opens the app (not yet in signup mode), the initial `mode` is `login` so questionnaire won't show. The freeze is more likely from the loading state.

The freeze guard `authLoading || (user && profile?.onboarding_completed)` means if `authLoading` is true, nothing renders except a spinner. This can feel like a freeze if profile loading is slow.

Fix: Reduce loading guard to only `authLoading && !user` (i.e., only block if we have no user yet and are still checking). If user is logged in and redirecting, let the redirect happen faster.

### Issue 2 — Country select needs search
The `Onboarding.tsx` step 2 uses a basic `Select` / `SelectContent` with 195 country items but no search. Fix: replace with a searchable combobox using Radix `Command` (already available via cmdk) inside a `Popover`.

File: `src/pages/Onboarding.tsx` — replace the `Select` block for country with a `Popover` + `Command` + `CommandInput` searchable dropdown.

### Issue 3 — Streak counter not working on dashboard
The `Activity.tsx` page uses `useActivityFeed` which computes a `streak` from `calculateGeneralStreak`. The dashboard itself doesn't show the streak — it only shows streak in `FocusAreas.tsx` (small text). Users expect a visible streak on the dashboard.

Fix: The `useActivityFeed` hook already calculates the streak. Add a small `StreakBadge` component to the Dashboard header area that uses the same `calculateGeneralStreak` logic from check-ins. This reads from `check_ins` table and displays the current streak count prominently.

File: Add streak display in `src/pages/Dashboard.tsx` using a simple query for check-ins.

### Issue 4 — "Apply as a therapist" option during signup → redirect to therapist console
Add a "Join as a therapist" link/button on the signup form. When clicked, it:
1. Navigates to `/become-therapist` (already exists as `BecomeTherapist.tsx`)
2. After the application is submitted on that page, redirect to `/therapist` (the therapist console at `Therapist.tsx`)

This is already partially handled — `BecomeTherapist.tsx` exists. We just need to add a visible "Are you a therapist? Apply here →" link on the Auth signup form that navigates to `/become-therapist`.

### Files to change

| File | Change |
|---|---|
| `src/pages/Auth.tsx` | Fix loading freeze guard + add "Apply as therapist" link on signup |
| `src/pages/Onboarding.tsx` | Replace country `Select` with searchable `Popover` + `Command` |
| `src/pages/Dashboard.tsx` | Add streak counter display using check-ins data |

All 3 changes are isolated and low-risk.
