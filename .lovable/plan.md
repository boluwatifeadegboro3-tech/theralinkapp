The "108 characters" text at the bottom of the journal entry is just a counter display — there is no actual limit on what you can write. But since it looks like a limit, I'll remove it.

## Change
- In `src/pages/JournalNewEntry.tsx`, remove the character counter `<div>` that renders `{body.length.toLocaleString()} characters`.

That's it — writing remains truly unlimited (it already was), just without the misleading counter.