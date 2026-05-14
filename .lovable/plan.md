# Plan — Make TheraLink feel intelligent

Five distinct changes. All are scoped, no scope creep.

---

## 1. Captured moments → live in Memory

Currently `CaptureFab` writes to `captured_moments` but they're not surfaced anywhere. Move them into the user-visible Memory page so "capture this" actually means something.

- **`src/pages/Memory.tsx`**: add a new top section "Things you captured" that lists the most recent ~20 rows from `captured_moments` (newest first), each with its short text, optional mood/tag, and timestamp. Allow inline delete.
- **`src/components/dashboard/CaptureFab.tsx`**: after a successful save, toast with a "View in Memory" action that links to `/memory#captured`.
- No schema changes — table already exists with RLS.

## 2. Add new focus areas + actually use them

The screenshot's grid is missing several states. Add them, and make the rest of the app read from them.

- **`src/config/questionnaireConfig.ts`**: extend `GOAL_OPTIONS` with the new entries:
  - `grief` — "Grief & Loss" 🕊️
  - `sleep` — "Sleep Difficulties" 🌙
  - `anger` — "Anger & Irritability" 🔥
  - `body_image` — "Body Image & Eating" 🍃
  - `identity` — "Identity & Belonging" 🪞
  - `parenting` — "Parenting & Caregiving" 🫶
  - `addiction` — "Addiction & Habits" 🌱
- Keep existing 9. New options appear automatically in `FocusAreas.tsx` (Profile) and onboarding `GoalSelector.tsx` because both read from `GOAL_OPTIONS`.
- **Make TheraLink act on focus areas** (the "feel intelligent" part):
  - **Dashboard `MomentsGrid`**: re-order/swap moments based on the user's top focus areas. e.g. user with `sleep` focus sees "I can't sleep" replace one slot; `anger` user gets "I'm angry" pinned; `grief` user gets "I'm grieving" first.
  - **Adaptive prompts (`src/lib/checkin/adaptivePrompts.ts`)**: weight prompt selection by focus areas in addition to time-of-day/mood.
  - **Today's Focus card** (`usePersonalizedGreeting` / dashboard greeting): when no urgent signal, surface a line tied to the user's top focus area ("You marked Sleep as a focus — your last 3 Sundays have been rough").
  - **Companions/Tracks library ordering**: in `src/pages/Library.tsx`, sort track and companion cards so items matching focus areas appear first (use existing `trackCircleMapping.ts` style id mapping).

No new tables — focus areas already store on `profiles`.

## 3. Today's action on every guided-track lesson

Track modules already render `minimum_viable_action` as "Today's action" (`ModuleContent.tsx`). The recent appends to Tracks 1/2/3 don't all populate it.

- **Migration**: audit `track_modules` rows where `minimum_viable_action IS NULL OR ''` and backfill a one-line, track-specific action for each (Anxiety: "Name 3 sensations in your body right now"; Grief: "Light a candle for one minute and notice"; etc.). Done as a single SQL `UPDATE … CASE` per track.
- Confirm `ModuleContent.tsx` always shows the block (it currently conditionally hides it when empty — keep that).

## 4. Fix moment-button routing

Update `src/components/dashboard/MomentsGrid.tsx` so the four "calming" moments share one destination, anger goes to tools, and grieving goes to a "just here" screen.

- **Spiralling / overwhelmed / ground / far-away** → all navigate to `/emergency-calm` which renders the "You're safe here" chooser (3rd attachment). Verify `EmergencyCalm.tsx` matches that visual: cream background, serif "You're safe here", three cards (Breathing Reset / 5-4-3-2-1 Grounding / Quick Body Scan). Adjust copy/styling if it diverges.
- **I'm angry** → `/tools` (TherapeuticTools page).
- **I'm grieving** → `/sit` which already exists; tweak copy to exactly: heading "You don't have to do anything." and subline "I'm just here." Remove other extra elements; keep the soft pulse + close button only.

## 5. Redesign Thera chat to match the spec (with TheraLink logo)

Apply the uploaded HTML's clean two-screen pattern to the existing `SupportChat.tsx` flow.

- **`src/pages/SupportChat.tsx` / `SupportChatContainer.tsx`**:
  - Strip the right-side Insights/Context/system cards from the chat view. Chat is just messages, time dividers, and an input.
  - New header: hamburger (opens history overlay) on the left, small TheraLink heart logo + "Thera" centered, overflow `⋯` on the right.
  - Use the design tokens from the spec: cream background, sage accents, Cormorant serif italic for Thera's opener line, Outfit for body. Add CSS vars locally or extend `index.css`.
  - User bubbles: forest-green bg, cream text, bottom-right small radius.
  - Thera bubbles: white, soft shadow, bottom-left small radius. First line in italic Cormorant serif when it's a greeting/opener.
  - Input bar: pill with mic + send, "In crisis — get help now" link below in rust color.
- **History view**: new component `ConversationHistoryOverlay.tsx` that renders as a full-screen overlay (not a sidebar):
  - Header: ← Back, "Your conversations" (Cormorant), "Private to you, always.", "+ New chat" pill.
  - Search bar.
  - Conversations grouped by `This week / Last week / Earlier` from `chat_conversations.updated_at`.
  - Each card: italic Cormorant title (use existing auto-title), preview (first user msg), tag chip (derived from `lastAnalysis.primaryEmotion` or stored on conversation), message count.
  - Active conversation highlighted in sage-pale.
- **TheraLink logo**: import the existing app heart logo (`src/assets/...` already used in header) and render it next to "Thera" in the chat header — small (24px), inline with the orb pulse animation as a fallback when no avatar.
- Keep all backend logic (`useSupportChat`, edge function, streaming, persistence) untouched.

## Out of scope
- Voice notes, pattern reflections cron, anniversary cards (Phase 2/3 from prior plan) — not requested here.
- Renaming "Theralink" → "TheraLink" across the app.

---

## Technical notes

- All DB changes are additive: one migration for backfilling `track_modules.minimum_viable_action`. No new tables.
- `captured_moments` already has the columns needed for the Memory list.
- `MomentsGrid` route changes are pure frontend.
- The Thera redesign is a CSS/markup overhaul of existing components; the message stream, history fetch, and conversation CRUD in `useSupportChat` stay as-is.
- Focus-area-driven personalization reads `profiles.focus_areas` (already populated) — no schema work, just reading it in 3-4 more places.

```text
Memory page
 ├─ Things you captured  ← new section (captured_moments)
 ├─ Patterns
 └─ Reflections

Dashboard
 ├─ MomentsGrid (re-ordered by focus_areas)
 │   ├─ spiralling/overwhelmed/ground/far-away → /emergency-calm
 │   ├─ angry                                  → /tools
 │   └─ grieving                               → /sit (minimal copy)
 ├─ CaptureFab → captured_moments → toast → /memory#captured

Thera (/support-chat)
 ├─ Chat view (clean, logo + "Thera")
 └─ History overlay (grouped, searchable)
```
