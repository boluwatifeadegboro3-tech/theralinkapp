# Polish and stabilise Theralink

## Part 1 – Home screen fixes (from your screenshots)

1. **Remove the safety line** under the two buttons ("Theralink isn't monitored... Get support now"). Get support stays reachable from Calm now, the menu and the Get help page.
2. **One check-in, not three.** Today the home screen has a Full check-in button, the "How are you right now?" card, and Check-in in the bottom bar. Change:
   - Remove the Full check-in button at the top. Calm now becomes the single top action, full width on phones.
   - Keep the "How are you right now?" card as the one check-in on the home screen.
   - Full check-in stays in the bottom bar (phone) and side navigation (tablet/computer).
3. **Remove the floating "Part of today's focus. Tap when you've done it / Done" bar.** Instead, a focus step counts as done automatically when the person saves or finishes the exercise (e.g. Save Boundary), then they go to the next step or back home. The bar never covers the page again.
4. **Organise "Before your next session"** into one tidy card with clear sections: This week at a glance, What you'd like to bring, Homework progress, and one "Add something to bring" action. Placed directly under "From your therapist" instead of at the bottom.
5. **Computer layout uses the full screen**: wider content area and a three-column arrangement on large screens (Your day | Your care | Moments & saved work), still with a sensible maximum width so text stays readable.

## Part 2 – App-wide Back, Cancel and leaving unsaved work

- One shared header with a labelled **Back** that goes to the previous screen in the workflow, or to the right home/list screen when opened from a direct link (no dead Back buttons).
- **Cancel** always exits the current task to where it started; if something was typed, a dialog says what will be lost with "Keep editing" / "Discard".
- Browser Back triggers the same unsaved-work warning.
- Icon-only arrows and X buttons get visible or spoken labels.

## Part 3 – Loading, errors and submissions

- Keep navigation bars mounted between screens; only the page content fades (instant when reduced motion is on).
- Show a loader only after a short delay, so fast screens never flash.
- Shared error card with "Try again", and shared empty states.
- Buttons lock while saving and show a short "Saved" confirmation, preventing double submits.

## Part 4 – Keyboard, forms and screen sizes

- Active fields and their buttons scroll above the phone keyboard; the bottom bar hides while typing.
- Correct keyboard types (email, number, search); typed text kept when validation fails; errors shown under the field.
- Check every main screen at small phone, large phone, tablet, laptop and wide monitor sizes: no sideways scrolling, nothing hidden behind fixed bars, safe-area spacing on notched phones.

## Part 5 – Consistent design

- One page-header pattern, one card style, one button set and consistent section spacing across client and therapist screens.
- Group related items into sections instead of equal tiles.

## Checking

Walk through on phone, tablet and computer: open a feature and go back, cancel a form with and without changes, edit and save, browser Back, typing with the keyboard open, and a simulated loading failure. Run existing tests and add tests for the Back/Cancel and unsaved-work rules.

## Technical details

- Dashboard.tsx: drop notEmergency paragraph and Full check-in Link; reorder WeekSnapshotCard after FromTherapistCard; xl 3-column grid; widen PageContainer at xl/2xl.
- Remove FocusStepFinishBar mount in App.tsx; call finishFocusStep from the shared save path of tools opened with `from=right_now&step=` (tool entry save helper), then navigate to next step.
- WeekSnapshotCard.tsx restructured into labelled sections.
- New shared `PageHeader` (Back with fallback route via history index check), `useUnsavedChangesGuard` (react-router blocker + beforeunload), `ConfirmDiscardDialog`, `DelayedLoader`, `ErrorState`, `SubmitButton`; roll out screen by screen.
- Mobile: visualViewport-based keyboard handling and scrollIntoView on focus; hide MobileBottomNav while an input is focused.
- Note: the phone top bar is currently fixed, which differs from your earlier "non-sticky header" rule. I'll keep it fixed unless you say otherwise.
