
# Fix Thera chat layout + one-tap history behavior

## What’s actually broken
1. The composer is still not pinned like ChatGPT because the chat shell never gets a true full-height mobile viewport. `SupportChatContainer` uses `h-full max-h-[calc(100vh-56px)]`, but that only caps height — it does not force the chat to fill the available screen on mobile.
2. History scroll-to-top is racing incorrectly. `isHistoryLoad` is set before `loadConversation()` finishes, so the effect scrolls the old view to top, clears the flag, then the newly loaded conversation arrives and gets auto-scrolled back to the bottom.
3. The mobile history drawer is currently opened through `SheetTrigger`, which can feel unreliable on a tiny icon hit target. A direct open button will make it respond on the first tap consistently.

## Implementation plan

### 1. Give the support chat a real full-height mobile shell
**Files:** `src/pages/SupportChat.tsx`, `src/components/support/SupportChatContainer.tsx`

- Make the page use a strict vertical flex layout with a real viewport height:
  - page wrapper: `min-h-[100dvh] flex flex-col`
  - main area: `flex-1 min-h-0`
- Remove the fragile `max-h-[calc(100vh-56px)]` sizing from `SupportChatContainer`
- Make the chat shell itself `flex h-full min-h-0 overflow-hidden`
- Keep the message list as the only scrollable region: `flex-1 min-h-0 overflow-y-auto`
- Keep the input in a non-scrolling footer (`shrink-0`) so it stays pinned to the bottom like ChatGPT

### 2. Make history open on the first tap
**File:** `src/components/support/SupportChatContainer.tsx`

- Replace the mobile `SheetTrigger` wrapper with a normal button:
  - `onClick={() => setSidebarOpen(true)}`
- Keep the sheet controlled with `open={sidebarOpen}` / `onOpenChange={setSidebarOpen}`
- Slightly enlarge the tap target if needed, but keep the clean minimal look

This removes trigger indirection and makes the drawer behavior deterministic on mobile.

### 3. Fix history so selected chats open from the very first message
**Files:** `src/components/support/SupportChatContainer.tsx`, optionally `src/hooks/useSupportChat.ts`

- Remove the current `isHistoryLoad` state-based scroll logic
- Replace it with a ref-based “pending scroll mode” so it only applies after the selected conversation has actually loaded
- Update `handleSelectConversation` to:
  1. mark next scroll mode as `"top"`
  2. close the drawer
  3. await `loadConversation(id)`
- After the new messages render, run a top scroll once
- For normal sending/streaming, keep the existing bottom-anchor auto-scroll behavior

Recommended approach:
- use `useLayoutEffect` or `requestAnimationFrame` after the loaded messages commit
- only scroll to bottom for active/new chat updates
- only scroll to top for history selections

This will make old conversations open at message #1 every time.

### 4. Preserve ChatGPT-style behavior for active chats
**File:** `src/components/support/SupportChatContainer.tsx`

- Keep the bottom anchor pattern for live chatting
- Keep `justify-end` only for active short conversations
- Ensure history loads bypass smooth bottom scrolling
- If needed, use:
  - top scroll for history: instant
  - bottom scroll for new messages: smooth

## Files to update
- `src/pages/SupportChat.tsx`
- `src/components/support/SupportChatContainer.tsx`
- `src/hooks/useSupportChat.ts` (only if returning a clearer completion signal from `loadConversation` helps)

## Expected result
- The message box stays pinned at the bottom on mobile
- The history drawer opens on the first tap
- Selecting any past conversation opens it from the very first message, not the latest one
- Live chat still behaves like ChatGPT with smooth bottom anchoring for new messages
