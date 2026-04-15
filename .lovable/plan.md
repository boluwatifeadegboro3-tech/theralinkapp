

# Fix AI Chat: Input Position, Insight Card Design, and Conversation History

## Issues from screenshots

1. **Input stays at top on mobile** — The `ScrollArea` + flex layout doesn't properly pin the input to the bottom on mobile. The `max-h-[calc(100vh-56px)]` constraint combined with `ScrollArea` (which uses an inner viewport div) doesn't fill the available space correctly.

2. **Double close button on conversation sidebar** — The `SheetContent` component already renders a built-in `X` close button (line 60 of sheet.tsx), and the `SupportChatContainer` adds a second manual `X` button (lines 210-213). They overlap, creating the broken look in screenshot 3.

3. **ConversationInsightCard looks cluttered** — The "Detected: Sad" bar with intensity dots and action pills needs a cleaner, more modern layout.

## Changes

### File 1: `src/components/support/SupportChatContainer.tsx`

**Fix input pinning**: Replace `ScrollArea` with a native scrollable div using `overflow-y-auto` and `flex-1 min-h-0` so the flex column layout properly pushes the input to the bottom.

**Fix double close button**: Remove the manual close button header from the Sheet content (lines 208-214). The built-in `SheetContent` close button is sufficient. Add a `SheetTitle` for accessibility.

**Auto-scroll fix**: Update the scroll ref to target the native div and scroll to bottom on new messages.

### File 2: `src/components/support/ConversationInsightCard.tsx`

Redesign to be cleaner and more modern:
- Wrap in a subtle card container with rounded corners and muted background
- Replace the raw intensity dots with a slim horizontal progress bar
- Stack the emotion badge and intensity on one clean row
- Make action pills more compact with subtle styling
- Reduce visual noise from icons

### File 3: `src/components/support/ConversationList.tsx`

**Load from beginning**: When a conversation is selected and loaded, the messages already load in ascending `created_at` order. The scroll ref should start at top (showing the beginning) rather than auto-scrolling to bottom. Actually — the user says "show up from the beginning," meaning they want to see messages from the start of the conversation when clicking history. The current `useEffect` auto-scrolls to bottom. We'll add a flag so that when loading a past conversation, it scrolls to top instead.

This requires a small coordination change in `SupportChatContainer.tsx`: track whether the load was from history vs new message, and only auto-scroll to bottom for new messages.

## Technical summary

| File | Change |
|------|--------|
| `SupportChatContainer.tsx` | Replace `ScrollArea` with native div, remove duplicate close button, add scroll-to-top for history loads |
| `ConversationInsightCard.tsx` | Redesign: card wrapper, slim progress bar, cleaner action pills |
| `ConversationList.tsx` | No changes needed (data loading is fine) |

