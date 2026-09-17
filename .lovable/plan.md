# Check-in history, Progress, and a tighter Today's Focus

## 1. Today's Focus

**Carrying chips.** The card currently shows three chips and "+89 more" (the count is also wrong because legacy ids are being counted). Replace with: the first three chips, then a **View all** control beside the third. It opens a list of everything selected or written, each row with a **Remove**, plus an **Add** field for a new one and **Update** to save. Saving re-shapes the day's steps immediately.

**Steps.** Every selected or written focus area gets AI-written steps — one or two, depending on what that area needs, so nothing selected is ever left without a step. Each step says what to do, why it fits, and how long, and opens a real Theralink screen (a tool, a moment, the journal, Thera) whenever one fits; otherwise it is a plain off-app step. The card shows the first four; below them a **View more** expands the full plan grouped under the focus area each step belongs to.

**Crisis country picker.** Inside Today's Focus the country list opens above the panel and cannot be scrolled or tapped (second image). It is rebuilt as a plain scrollable list inside the same panel — search at the top, the list scrolls with the finger, tapping a country selects it and closes.

**Glitch on return.** Coming back to the dashboard from a feature briefly shows the card empty or re-ordered. The card will keep the last known plan on screen and only swap in a newer one once it is complete, so there is no flash.

## 2. Check-in history, rebuilt

Each entry gets its own clear treatment and shows what was actually captured:

- **Check-in** — date, how you were, the feelings named, the focus area it was about, and an excerpt of what you said. Opening it shows the full conversation, the ratings, and the steps that followed.
- **Journal** — title and an excerpt, quiet and text-led.
- **Evening ritual** — its own evening treatment with the three answers.
- **Reflection** — where it came from plus the text.

Grouped by day with a simple filter, no two entry types looking alike, and never "journal entry" at the top of a check-in.

## 3. Progress, rebuilt

The top of the page stays as it is. Beneath it, one page read top to bottom, each section a plain answer drawn only from stored data, and saying plainly when there isn't enough yet:

1. How have I been?
2. What has changed?
3. What have I been experiencing?
4. What has been affecting me?
5. What have I been working on?
6. What have I tried?
7. What seems useful to me?
8. What should I notice?
9. What can I do next?

Ranges: 7 days, 30 days, 90 days, 1 year. No scores, badges or invented progress.

## 4. Tour

Back to the earlier style with the real highlight ring around each feature. At Today's Focus it highlights only the top of the card, not the whole card with its steps. The Back/Skip controls get clear separation from Continue so they can't be mis-tapped.

## 5. Two-step verification

Sign-in currently lets an enrolled user straight through without asking for the code. The sign-in check will be corrected so that whenever an account has a verified authenticator, the code screen always appears and the session is not usable until the code is accepted — with a clear message on a wrong or expired code.

## 6. Loading and transitions

Every loading state across Theralink becomes the same thing: the Theralink wordmark with the single sweeping line underneath, nothing else — no spinners, skeleton flashes or dot rows on full-screen loads. Screen-to-screen movement uses one calm fade so entering and leaving any screen feels steady.

## Technical notes

- `YourPathTodayCard`: carrying chips → 3 + `View all` opening a manage sheet (remove / add / update writing `life_experiences` + `custom_focus_areas`, then `regeneratePlan`); label count derived from the same source as Focus Areas so stale legacy ids stop inflating it.
- `generate-focus-plan`: prompt and slot allocation changed from fixed time slots to per-focus-area coverage (1–2 actions each, `concern` set to the area), routes resolved against `resolveSuggestionRoute` so only real screens are linked; `useFocusActionPlan` groups by `concern` for the View more list and stops clearing `data` while regenerating.
- `CrisisSupport`: drop Popover+cmdk (broken inside the dialog on iOS) for an inline searchable list with `overscroll-contain` and touch-safe scrolling.
- History: entry-type components (`CheckinCard`, `JournalCard`, `RitualCard`, `ReflectionCard`) reworked; check-in read view pulls transcript, `check_in_dimensions`, `check_in_themes` and `carrying_tag`.
- Progress: `useProgressStory` extended to the nine questions from `check_ins`, `check_in_themes`, `check_in_dimensions`, `action_completions`, `user_tool_entries`, `reflections`; `Growth.tsx` rebuilt below the existing header.
- `AppTour`: restore ring-highlight step rendering, target the Today's Focus header element rather than the whole section, spacing between control groups.
- Auth: gate on `mfa.getAuthenticatorAssuranceLevel()` `nextLevel === 'aal2' && currentLevel !== 'aal2'` and verified factors only; block redirect until `mfa.verify` succeeds.
- Loading: single `SplashScreen` for all Suspense/route fallbacks; `SoftTransition` applied at the route boundary.
