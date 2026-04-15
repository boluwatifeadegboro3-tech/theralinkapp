

# Faster Load + Cleaner AI Chat

## Performance improvements

### 1. Prefetch the landing page critical path
The `QueryClient` is created with defaults. Add `staleTime` and smarter defaults to reduce redundant requests on mount.

### 2. Eagerly preload the Dashboard chunk
After the Landing page renders, use `requestIdleCallback` to preload the Dashboard chunk since most users navigate there. Add a preload hint in the Landing page component.

### 3. Reduce duplicate network calls
The network logs show **triple** `check-subscription`, **triple** `ai_chat_usage`, and **double** `chat_conversations` calls on page load. The `SubscriptionProvider` and `useAIChatUsage` are likely called from multiple mount points. Fix by:
- Adding `staleTime: 30_000` and `refetchOnWindowFocus: false` to the QueryClient defaults
- Deduplicating subscription checks with a shared query key

### 4. Optimize the SplashScreen
Currently imports `TheralinkLogo` component. Inline a simple SVG or use CSS-only loading to avoid any JS dependency for the initial paint.

## AI Chat UI cleanup

### 5. Streamline SupportChatContainer welcome screen
- Remove the `PremiumGate` + collapsible `AIInsightsPanel` from the welcome — it adds visual clutter before the user has even started chatting
- Simplify the welcome to: logo, greeting, 4 suggestion pills in a cleaner layout
- Reduce vertical spacing and remove the oversized gradient blur effect

### 6. Clean up ChatMessage layout
- Reduce avatar size consistency (currently 6x6 in messages, 8x8 in typing indicator — normalize to 7x7)
- Remove the `hover:bg-muted/30` row highlight — it's distracting in a chat interface
- Make the copy button always subtly visible (not just on hover) on mobile, since hover doesn't work on touch

### 7. Simplify the input area
- Remove the voice button when not supported (currently shows a disabled tooltip button — just hide it)
- Tighten the bottom disclaimer text spacing

### 8. Typing indicator alignment
- Match the avatar size and gap to ChatMessage for visual consistency

## Files to modify

- `src/App.tsx` — QueryClient defaults + Dashboard preload
- `src/components/support/SupportChatContainer.tsx` — Remove insights panel from welcome, simplify layout
- `src/components/support/ChatMessage.tsx` — Normalize avatars, remove hover highlight, mobile copy button
- `src/components/support/ChatInput.tsx` — Hide unsupported voice button, tighten spacing
- `src/components/support/TypingIndicator.tsx` — Match avatar size to ChatMessage

