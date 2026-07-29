## 1. Homepage experience selector copy (EditorialHero.tsx)

Keep design, layout, animations, colours, and functionality identical. Only:

- Remove the "For me / For practitioners" role tagline (line 28-33) and the "↓ Tap to switch view" hint (line 36-41).
- Insert one heading above the toggle: **"Choose the experience that's right for you."** (styled as a small serif eyebrow-heading matching current spacing).
- Rename the client toggle button label from "I need support" → **"I'm here for my wellbeing"** (line 85) and the CTA line 151 to match.
- Subline copy (line 113-115):
  - client → **"Whether you're feeling overwhelmed, lost, or simply looking after yourself, Theralink is here to support your journey."**
  - therapist → **"Run and grow your practice. Clear the admin desk. Support your clients between sessions."**
- Leave the "I'm a therapist" button, headline, body paragraph, and CTA behaviour untouched.

## 2. Vibrating sticky nav (Landing.tsx line 86-93)

The sticky nav uses `backdrop-blur-md` + semi-transparent bg, which jitters on iOS scroll. Fix:
- Give the nav an explicit height (`h-16`) and `transform-gpu will-change-transform` to force a stable compositor layer.
- Replace `backdrop-blur-md` + `rgba(...,0.92)` with a fully opaque `var(--ll-cream)` background (no blur), which removes the repaint-on-scroll jitter while keeping the same look.

## 3. Theralink splash (SplashScreen.tsx)

Second screenshot shows three dots on cream — user wants the branded loader here. Restore the wordmark:
- Render `Theralink` (serif, matching landing) centred with a subtle pulse, keeping cream background. Remove the three-dot placeholder.

## 4. Double X on Conversations sheet (SupportChatContainer.tsx line 224-250)

Radix `SheetContent` already renders a built-in close X in the corner; the header adds a second manual X → two X icons.
- Remove the manual `<Button>` with `<X />` from the sheet header. Keep title/description.

## 5. Thera chat history missing assistant replies

Bug in `useSupportChat.ts` line 558: `finalConvId = currentConversationId || await pendingConversationRef.current`. For a brand-new conversation the `.then` handler on line 439-447 sets the ref back to `null` before this line awaits it → assistant message is never saved, so reloaded conversations only show the user's turns.

Fix:
- Store the resolved id in a local variable inside the `.then` (e.g. `newConvIdRef.current = newConvId`) or don't null out `pendingConversationRef.current` until after save. Cleanest: keep a `newConversationIdRef` that holds the id after resolution, and use `currentConversationId || newConversationIdRef.current || await pendingConversationRef.current` when saving the assistant message.
- Verify by starting a new chat, sending one message, reopening the conversation from history — both user and Thera turns should appear.

## 6. Rename "Theralink" → "Thera" in chat header (SupportChatContainer.tsx line 259)

- Change the `alt="Theralink"` and the visible label span from `Thera` (already "Thera") — the label is already correct, but the logo `alt` should read "Thera". Confirm the visible text stays "Thera".

## Out of scope
No functional/behavioural changes beyond the five bug fixes above. No redesign of the hero, splash, sheet, or chat surfaces.
