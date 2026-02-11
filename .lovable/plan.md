
# Plan: Fix Meeting Links, Moderator Access, Circle Labels, and Add In-App Guide

## Issue 1: Meeting Links Missing for Most Circles (Data Issue)

**Root cause**: Only 3 out of 23 circles have `meeting_link` values in the database. The other 20 have `NULL`. The code works correctly -- it calls `get_circle_meeting_link` RPC for active members, but returns `NULL` because the data is empty.

**Fix**: Database migration to populate Jitsi meeting links for all circles using the pattern `https://meet.jit.si/theralink-{topic}-{label}`.

```sql
UPDATE circles SET meeting_link = 'https://meet.jit.si/theralink-' || topic || '-' || lower(circle_label)
WHERE meeting_link IS NULL;
```

---

## Issue 2: Moderators Blocked by Premium Gate

**Root cause**: In `useSubscription.ts`, the `isPremium` flag checks for `isAdmin` but NOT for moderator role. Moderators without a paid subscription get blocked by the `PremiumGateView` on the Circles page.

**Fix**: Add a moderator check in `useSubscription.ts`:
- Add `isModerator` state, similar to `isAdmin`
- Include it in the `isPremium` return: `isAdmin || isModerator || isOrgMember || ...`

---

## Issue 3: Moderator Console Missing Circle Labels (A/B/C)

**Root cause**: The `CircleWithMembers` type only has `id`, `title`, `topic`. The `circles_public` view includes `circle_label` but the moderator page queries `circles_public` and doesn't select `circle_label`. The `ObservableCircleCard` only shows `circle.title` without the label.

**Fix**:
- Update `CircleWithMembers` type to include `circle_label`
- Update `Moderator.tsx` fetch to select `circle_label` from `circles_public`
- Update `ObservableCircleCard` to display the label (e.g., "Anxiety Reset Circle **A**")

---

## Issue 4: In-App Guide for Users

**Current state**: There's an onboarding flow with goal selection and assessment, but no ongoing guide to help users understand features, set goals, or discover what to work on.

**Fix**: Create an `AppGuide` component accessible from the Dashboard. It will be a card-based walkthrough covering:
- **Your Goals**: Shows selected onboarding goals with links to relevant tracks/circles
- **Features Overview**: Quick cards explaining Tracks, Circles, Check-ins, Tools
- **What to Work On**: Personalized suggestions based on their goals and assessment results
- Add a "Getting Started" or "Your Guide" card on the Dashboard that links to a `/guide` page

### Files to create:
- `src/pages/AppGuide.tsx` -- main guide page with sections

### Files to modify:
- `src/App.tsx` -- add `/guide` route
- Dashboard page -- add a guide entry point card

---

## Technical Summary

| Area | Change | Files |
|------|--------|-------|
| Meeting links data | Populate all circles with Jitsi links | DB migration |
| Moderator premium bypass | Add `isModerator` to `useSubscription` | `useSubscription.ts` |
| Circle labels in mod console | Add `circle_label` to type + query + display | `types.ts`, `Moderator.tsx`, `ObservableCircleCard.tsx` |
| In-app guide | New guide page + dashboard entry point | `AppGuide.tsx`, `App.tsx`, Dashboard |
