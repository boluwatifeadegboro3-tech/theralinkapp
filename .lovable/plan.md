# Clean-up, invitations, intake-first requests and loading

## 1. Quick check-in in History (image 1)
A saved quick check-in shows "Nothing was written down in this one." Show what was actually saved instead: mood, feeling words, energy and any note, e.g. "Mood 6/10 · Calm, tired". Use the "nothing written" line only when the entry really is empty.

## 2. Progress page redesign from "What keeps showing up" down (image 2)
Rebuild the lower half from scratch, minimal and calm:
- **What keeps showing up**: one short card for each of the 3 strongest items, each with a title, one plain sentence and a "came up 3 times" line. "You may not have noticed", quotes and dates move into a tap-to-open detail sheet. The Patterns / Going well / What's changing tabs stay; everything else is hidden behind "Show more".
- **What helps**: one list mixing real-life and Theralink items, with no more than 3 rows (name, one line, "Try again"). The "Still finding out" section folds behind a single link.
- **Month in review**: one summary line, then a folded section with the detail.
- Fewer labels, badges and borders, more space between parts, one font size for body text. Nothing is made up; all content still comes from what the person actually wrote.

## 3. Therapist console navigation (image 3)
- Bottom bar: Home, **Workspace**, Requests, Alerts, More. Clients moves into Workspace (top section) and More.
- Private Workspace page reorganised into clear groups with space between them: Clients, Sessions & notes, Homework, Clinical tools.
- More menu tidied into short grouped lists: Account, Practice, Billing, Help. Duplicates removed.
- Home: the four stat cards become one compact row, and the "Open workspace" card is removed now that Workspace is in the bottom bar.

## 4. App-wide tidy pass
Go through every page (client, therapist, admin, founder, public) in this order: consistent page header, at most one main action per section, long explanations shortened or folded, even spacing, no crowded cards. Done in batches, with screenshots checked on mobile and desktop.

## 5. Invitations (image 4)
- Cancelled invitation screen: show **Sign up** for visitors without an account and **Sign in** for those who have one, never "Go to home". This is based on whether the invited email already has an account.
- Invited new client: goes through normal client sign-up and onboarding but **skips "Are you working with a therapist?"**, with a note: "You'll be connected to [therapist name] automatically." The connection is made when onboarding finishes.

## 6. Branded loading only
Replace every remaining spinning circle (about 60 places) with the Theralink loader. Full pages get the splash, and buttons and small areas get a small pulsing Theralink mark.

## 7. "Add" button in onboarding (image 5)
The Add button next to "Add your own…" wraps into a vertical "A d d". Fix it so it stays one fixed-width button on the same line on small phones.

## 8. Intake form first, then requests
- Fix the **Submit intake form** button: investigate first (reproduce, read the error), then fix the cause.
- Clients can't send a request to a therapist until their intake form is done. The request button links to the intake form and then returns them to the request.
- Therapists see the client's intake on the request card ("Review intake") and must open it before Accept/Decline become active. The server also checks that an intake exists.

## Technical details
- History: format `check_ins` mood/emotions/energy in the History entry renderer, with an i18n fallback key.
- Progress: new components under `src/components/growth/` replacing the current insight cards. Data still comes from `progress-insights` / `useRealLifeInsights`.
- Therapist nav: the `TherapistLayout` bottom nav config, workspace page sections and More sheet.
- Invite: the invite-lookup RPC returns `has_account` (boolean only, no email leak). An `invited_therapist` flag in onboarding draft state skips the step, and `accept_client_therapist_invite` runs on completion.
- Loader: a new `BrandLoader` (inline) component. All `Loader2` uses are swapped, with a test that no `Loader2` imports remain.
- Intake gate: check `ClientIntakeForm.tsx` submit errors. The request-creation RPC/policy requires a completed intake. Accept/decline is gated in the UI and the RPC. Tests cover "no request without intake" and "cannot accept before intake viewed".
- Verify with Playwright screenshots at 390px and 1280px, plus the existing test suite.
