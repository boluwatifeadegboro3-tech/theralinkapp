# Focus, emails, Right Now, Toolkit, Patterns, language and sign-in fixes

Each item starts by reproducing the problem in the preview, then fixing what that turns up.

## 1. Today's Focus ignores written focus areas
When you write something under "Something else" and the list shows "0 selected", Today's Focus acts as if nothing was chosen. Written entries will count as selections: the counter includes them, they save straight away, and Today's Focus writes steps for them the same way it does for ticked items.

## 2. "Saved automatically" flicker
The save indicator in the recording jumps around. It will show one calm state at a time (Saving… then Saved), with no layout shift and no flashing on every keystroke.

## 3. Every notification also goes to email
- Every in-app notification (messages, requests, sessions, connection decisions, reminders, invitations) also sends an email to the person it is for.
- The notification settings switches are respected for email as well as push. Turning a switch off stops that email.
- Emails only start arriving once your sending domain (notify.theralinkapp.me) finishes verifying. Until then they wait in the queue. This needs the DNS step from before.

## 4. I'm Spiraling breathing starts straight away
The breathing circle starts moving and counting the moment the screen opens, with no still "Hold" frame first.

## 5. Skill instructions become a gentle guide
"Paced Breathing with Activity" (and every skill like it) becomes guided: one step on screen at a time, read aloud in a slow, soft voice with pauses between steps, and a pace control. No wall of text, no rushing.

## 6. Toolkit list: animation and type label
Each card shows the small moving preview from the start of that exercise or skill, plus a clear "Exercise" or "Skill" label.

## 7. Opening an item hides "Tell us what you're going through"
- "Tell us what you're going through" appears only on the main Toolkit page.
- Tapping an exercise or skill opens it full screen, without that box above it.
- The library gets more space: bigger gaps between cards, fewer lines per card, clear section headings.

## 8. Patterns, worded carefully
A new "Patterns we're noticing" section, filled only from real check-ins and shown only once there is enough data:
- When stress tends to be higher (day of week, poor sleep, after difficult conversations, time of day such as 8 PM to midnight).
- What you mention most often.
- What has helped (for example: "Your last 6 grounding sessions were followed by lower reported intensity on average").
- Wording always describes, never claims a cause: "You've often reported higher anxiety after mentioning work."

## 9. Progress answers the big question
The top of Progress gives one plain summary: what seems to be happening with your wellbeing, what helps you, and what to do next. The summary comes from what you have logged and links to one next step. If there isn't enough data yet, it says so honestly.

## 10. Therapists stay where they are
For accounts that can open the Therapist console, going back from a feature returns to the last client screen. The console opens only when the Therapist console button is tapped.

## 11. Language
- Changing the language updates the current screen straight away.
- The first visit uses the browser's language.
- A language picker is added to the landing page header.

## 12. Two-step verification
Reproduce it with a test account: turn it on, sign out, sign back in. Then fix whatever is found, so that once it's on, every sign-in asks for the code and the app stays locked until the code is entered.

## 13. Unsent letter and Right Now steps
- After "Keep it here, unsent", ask: "Save this to your history?" with Save and Don't save.
- If saved, it appears in check-in history clearly labelled "Unsent letter", separate from check-ins.
- Either way, you go back to the step list with this step ticked and the next one pointed out.
- This applies to every Right Now moment: finishing one step never ends the flow. "How are you feeling now?" comes only after every step is done.

## Technical notes
- Focus areas: include `custom_focus_areas` in the selected count and in the `generate-focus-plan` inputs. Debounce the autosave and hold one save state.
- Email: a single `notify_*` path calls `send-transactional-email` per notification, gated by `notification_preferences` / `user_preferences` email columns. Add any missing columns and templates, then redeploy.
- Spiral breathing: start the animation timer on mount.
- Guided skill player: step state, `speechSynthesis` with a slow rate and pauses between steps, and a pause/resume control.
- Toolkit: add a `kind` badge and reuse each tool's intro animation as a thumbnail. Render the finder only on the `/toolkit` index. Items open on their own routes.
- Patterns and summary: server-side aggregation over check-ins, tool entries and intensity ratings, with a minimum sample size before anything shows. Wording comes from fixed templates.
- Therapist back: `navStack` skips the console as a back target unless it was entered through the button.
- i18n: render from `i18n.language` reactively, add a `LanguageSelector` in the landing nav, and keep detection order localStorage then navigator.
- MFA: check the AAL gate after sign-in and on session restore.
- Unsent letter: save to `user_tool_entries` with type `unsent_letter`, show it in History, and extend the Right Now sequence gate to every moment.
