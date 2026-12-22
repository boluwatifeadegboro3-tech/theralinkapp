# Session components rules
- `BringToSessionButton` owns its question text (`prompt`), so the whole offer hides for people without an active therapist connection.

- "Bring to my next session" notes are a title line plus `Label: value` lines built by `buildSessionTopicDetail` and read by `parseSessionTopic` (`src/lib/sessionTopics.ts`); SessionAgenda renders both that and older one-line topics.
