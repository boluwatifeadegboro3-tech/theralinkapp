
## Implementation Plan

### Task 1 — Disable email confirmation (Supabase Auth)
Configure `auto_confirm_email: true` so users are active immediately after signing up. No email verification step required.

### Task 2 — Remove email verification banner from Onboarding
**`src/pages/Onboarding.tsx`**:
- Remove `resendingEmail` useState
- Remove `emailBannerDismissed` useState  
- Remove `handleResendEmail` function
- Remove the JSX block: `{showProgress && !emailBannerDismissed && ( <div>...Check your inbox...)</div> }`
- Remove unused `Mail` import if it's only used for the banner

### Task 3 — Add "Explore" link to desktop nav for new users
**`src/components/dashboard/DashboardNav.tsx`**:
- Import `useAuth` and `Compass` from lucide-react
- Compute `isNewUser` = `profile?.created_at` within last 30 days
- Add a `<Link to="/guide">` with Compass icon, labelled "Explore", shown only when `isNewUser` is true
- Style it subtly with a small animated indicator dot (like a `relative` wrapper with a `ping` dot on the icon) so it naturally draws the eye without being intrusive
- The link disappears automatically after 30 days — no user action needed
