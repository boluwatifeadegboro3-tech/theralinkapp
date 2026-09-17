# History, Today's Focus and the Right Now flows

## 1. Check-in history, simplified

Each saved check-in reads as a transcript, nothing else:

- The question that was asked, highlighted.
- The answer given, underneath it.
- Repeated for every question in that check-in.
- Then the steps that were given at the end.

Removed from History: the "Last 30 days" summary strip at the top, and reflections as an entry type (no reflection filter, no reflection cards). Evening ritual is shown the same way as a check-in: the three questions asked with the answers underneath.

In the bottom bar the middle-left tab is renamed **History** (it currently says Reflections and already opens History).

## 2. Today's Focus

**Update button hangs.** Saving the carrying list currently waits for the whole AI plan to be rebuilt before the dialog closes, so it spins for a long time. Saving will write the list, close immediately, and rebuild the steps quietly behind the card.

**View all.** Shown only when more than three items are being carried. Three or fewer: just the chips.

**Steps match only what is selected.** Right now the plan also pulls concerns out of past check-in text, which is why selecting only "I'm not feeling like myself" produced steps for overwhelm, burnout and feeling down. Concerns will come strictly from the current focus areas — selected plus written — one or two steps each, every selected item covered. Past check-ins still colour the wording, never add a new focus area.

**Updating focus areas forgets the old ones.** When the list changes, steps belonging to areas no longer selected are cleared, and fresh steps are written for the newly selected ones.

**No self-refresh.** Leaving the dashboard for a feature and coming back shows the same plan. A plan is only rebuilt when the user changes their focus areas or the day rolls over — never on return.

**Every step is AI-written**, and where a real Theralink screen fits (a tool, a moment, the journal, Thera) the step opens it directly; otherwise it is a plain off-app step with no dead link.

**View more steps** opens a full page listing every step grouped under the focus area it belongs to, rather than expanding inside the card.

## 3. Right Now flows

In "I can't sleep" (and every other Right Now moment that offers a set of things to do), the "How are you feeling now?" question only appears after all of them are done. Finishing one returns straight to the list, points at the next one and invites it; after the last one, the feeling question is asked.

## 4. Smart back

Back will skip over screens for things that no longer exist — a deleted entry, a removed focus area, a finished flow — and land on the nearest screen that is still there.

## Technical notes

- `History.tsx`: drop `HistorySummary`, drop the `reflections` filter and `ReflectionCard`; `CheckinCard`/`RitualCard` and the read view render `additional_notes.turns` as question (emphasised) + answer pairs, then `next_steps.steps`.
- `MobileBottomNav`: `nav.reflections` → a new `nav.history` key across all locales.
- `CarryingManagerDialog.save`: close on profile write; `onSaved` fires `regeneratePlan` without awaiting it in the dialog.
- `YourPathTodayCard`: render "View all" only when `carryingLabels.length > 3`; "View more steps" navigates to a new `/focus/steps` page grouped by `concern`.
- `generate-focus-plan`: `concernSources` = focus-area ids + custom entries only (check-in text demoted to context); on regenerate, delete today's rows whose `concern` no longer maps to a selected area before inserting.
- `useFocusActionPlan`: never call the generator on plain mount when rows exist; generation only on `force` (focus-area change) or first plan of the day.
- `MomentReflection` / moment pages: sequence gate — track completed tool ids, return to the tool list until all are done, then show the feeling question.
- `useSmartBack` / `navStack`: record and skip entries whose target no longer resolves.
