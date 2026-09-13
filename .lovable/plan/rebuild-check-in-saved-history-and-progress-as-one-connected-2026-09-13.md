# Rebuild check-in, saved history, and Progress as one connected journey

The check-in becomes the place to understand and work through what is happening today. History preserves each kind of writing in its own form. Progress turns everything saved across Theralink into a calm, useful view of change, patterns, and what helps.

## 1. Start every check-in from the person’s current focus

- Read only the focus areas currently saved in Profile, including anything typed under “Something else.” Removed areas will not be reused.
- If no focus area is set, begin with two clear choices: **Choose focus areas** or **Write what is on your mind now**. Returning from Focus Areas resumes the check-in instead of sending the person elsewhere.
- When Focus Areas changes, refresh the current check-in context immediately. A newly started conversation and its opening question will use the latest selection without requiring an app refresh.
- Keep what the person writes during this check-in as equally important as their saved focus areas. Today’s actual concern takes priority when it differs from the broader profile.

## 2. Make the check-in a genuinely adaptive conversation

- Thera asks one short question at a time, shaped by the latest focus areas, recent progress, time of day, the current conversation, and the person’s preferred tone.
- Questions follow what the person actually says. They do not repeat answered topics or force generic sleep, stress, energy, connection, or manageability questions when those are not relevant.
- The conversation stays flexible rather than ending after a fixed script. It continues until every distinct concern the person selected or wrote has been acknowledged and understood enough to support.
- Suggested replies remain optional; people can type or speak freely and can finish when they have said enough.
- AI responses return a structured “coverage map” of the concerns mentioned, feelings, context, and unanswered areas. This prevents one concern from being lost when several are shared.
- If AI is unavailable, a short conversational fallback still works and still saves; the person never loses what they wrote.

## 3. Replace the generic post-check-in screen

Remove **Here’s what we noticed** and move recurring-pattern language out of the check-in result and into Progress.

The new result has three clear parts:

1. **What I heard** — a grounded, specific reflection using the person’s own meaning without diagnosing, over-interpreting, or inventing causes.
2. **What may help now** — actions grouped by each concern they mentioned. Every concern must have at least one relevant action.
3. **Your check-in is saved** — a quiet confirmation with a direct link to the saved entry.

Actions will:

- Mix practical real-life support with relevant Theralink tools.
- Respect the current time and situation.
- Use previously helpful actions where the person’s own history supports that.
- Avoid a fixed maximum that leaves concerns uncovered; the number of actions follows the number of concerns while keeping each group easy to scan.
- Preserve the existing completion feedback: **Done for today**, how it felt, continue with the same focus, try something different when it did not help, or return tomorrow.

The check-in and action plan save before the result appears. The full transcript, structured concern coverage, summary, suggested actions, completed actions, and helpfulness feedback remain attached to the same entry.

## 4. Give each History entry its own reading experience

The current detail page is confirmed to use one journal-style layout for every entry. Replace it with type-specific views:

- **Journal** — retain the spacious writing-page treatment shown in the reference.
- **Check-in** — show the conversation as Thera question / user answer pairs, followed by “What I heard,” feelings recorded, actions suggested, actions tried, and feedback. It must not say Journal in the header.
- **Evening ritual** — show the ritual prompts and answers as a calm end-of-day review, not a journal article.
- **Reflection** — show where it came from, the prompt or tool, and the person’s reflection.

Keep the shared searchable History stream and filters, but make both cards and opened entries unmistakably different. Existing older entries receive a sensible type-specific fallback when a transcript or structured data is unavailable.

## 5. Rebuild Progress from the ground up

Create a clean, vertically organised page designed around the questions a person naturally wants answered:

### Overview
- A plain-language summary of how the selected period has felt.
- A simple timeline of check-in days and notable entries, with no decorative score dashboard.
- Time ranges: 7 days, 30 days, 90 days, and 1 year.

### What is changing
- Mood, stress, sleep, and energy only when enough comparable data exists.
- Compare the person only with their own previous period.
- Use careful language such as “has been easing,” “has stayed similar,” or “has felt heavier.”

### Patterns
- Move all recurring feelings, topics, situations, body signals, and time-of-day observations here.
- Build patterns from check-in transcripts and structured themes, journal/reflection themes, evening rituals, tools used, and completed focus actions.
- Require enough repeated evidence before calling something a pattern; otherwise label it as an early observation.

### What helps
- Show actions, tools, routines, and supports followed by better check-ins or marked helpful by the person.
- Distinguish **helped before**, **worth trying again**, and **not enough evidence yet** without claiming causation.

### Your focus and journey
- Show current focus areas and how recent entries connect to them, with an **Update focus areas** link.
- Provide a calm chronological list of saved check-ins, journal entries, reflections, evening rituals, and completed actions. Each item opens the correct History view.

The page will use clear section bands, restrained typography, consistent spacing, and compact summaries. It will not use nested cards, oversized tag clouds, rough clusters, diagnostic labels, badges, or unnecessary repeated information.

## 6. Shared intelligence and data integrity

- Use one normalized set of themes/concerns across check-ins, actions, History, and Progress so the same entry is not interpreted differently on each screen.
- Save structured concern coverage and action-to-concern links with each completed check-in.
- Record completed actions and helpfulness in the existing activity records so Progress can connect what happened with what helped.
- Invalidate and refresh Progress and History immediately after a check-in, focus-area change, action completion, reflection, journal entry, or evening ritual save.
- Keep all reads and writes scoped to the signed-in person; retain current crisis-language handling and clinical boundaries.

## Technical notes

- Update `converse-checkin` to read current focus areas directly on each call and return strict structured concern coverage, conversational state, and a grounded final summary. Continue using the fast model and immediate fallback question so the interface never sits blank.
- Update `personalize-checkin-next-steps` to accept the concern coverage map and return at least one validated action per concern, preserving allowed in-app destinations and adding time-aware real-life actions.
- Refactor `CheckInFlow.tsx` around the structured conversation result. Remove the mechanical `noticedSummary` and check-in-level pattern card; save the completed transcript and result before rendering actions.
- Split `JournalEntryPage.tsx` into type-specific readers selected by a shared history categoriser. Preserve the journal reader only for journal entries.
- Replace `useProgressStory` with a unified aggregation of `check_ins`, `check_in_dimensions`, `user_tool_entries`, action completion/outcome data, and current focus areas. Rebuild `Growth.tsx` around the five sections above.
- Add focused tests for immediate focus-area refresh, multi-concern coverage, save-before-result, distinct History readers, action-to-concern coverage, and Progress pattern/help thresholds.
- Verify on mobile and desktop, then complete an authenticated flow: update focus areas → start check-in → discuss multiple concerns → save → complete an action → open the check-in in History → confirm Progress reflects the new entry and action.
