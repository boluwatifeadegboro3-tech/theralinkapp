## Add a journaling mode picker (Guided vs Free)

When a user taps "New entry" in the Journal, instead of dropping straight into the 3-prompt guided flow, show a brief mode picker. They choose:

1. **Guided journaling** — the existing 3-prompt + free-write Thera flow (unchanged).
2. **Plain journaling** — a single open page where they just write whatever they want and save.

### Changes

**`src/pages/JournalNewEntry.tsx`**

- Add a new initial step `mode` to the `STEPS` flow, before `intro`. New flow:
  `mode → (guided: intro → prompt1 → prompt2 → prompt3 → freewrite → done) | (plain: plain → done)`
- Implement as a `mode` state (`'guided' | 'plain' | null`) plus conditional step arrays so progress bar and Back behavior stay correct in each mode.
- **Mode picker screen**: Two large tappable cards under a short Thera bubble ("How would you like to journal today?"):
  - **Guided** card — Sparkles icon, title "Guided journaling", subtitle "Three gentle prompts to help you reflect."
  - **Plain** card — BookOpen/PenLine icon, title "Plain journaling", subtitle "An empty page. Write whatever's on your mind."
- **Plain step**: One large `Textarea` (rows ~12), placeholder "Write whatever's on your mind…", a Save button, and a Back button to return to the picker. Reuses `handleSave` logic but persists only the plain text (no prompt headings prefixed).
- **Save logic update**: Branch in `handleSave` — if mode is `plain`, save `freeWrite` (or a new `plainText` state) directly as `reflection_text` (capped at 1000 chars). If mode is `guided`, keep current combined behavior.
- **Header Back**: From the picker, Back returns to `/journal`. From any sub-step, Back returns to the picker (not the previous step beyond the picker).
- **Progress bar**: Hide on the picker screen; show normally inside each chosen flow.

No database, route, or other page changes needed — the journal list already renders any `check_ins` row with `reflection_text` regardless of how it was authored.

### Technical notes

- Keep the existing `STEPS` const for guided mode; add a parallel `PLAIN_STEPS = ['mode', 'plain', 'done']` and select which array drives `stepIndex`/progress based on `mode`.
- Cap plain text at 1000 chars to match the current schema usage; show a small char counter under the textarea.
- Reuse `TheraBubble`, existing `done` screen, and toast handling — no new components required.