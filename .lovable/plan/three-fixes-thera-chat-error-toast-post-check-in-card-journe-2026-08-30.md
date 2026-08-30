# Three fixes: Thera chat error toast, post-check-in card, journey layout

## 1. "Connection issue / Load failed" in Thera chat

In the screenshot Thera's reply arrived in full, yet a red error toast appeared. The chat hook streams the reply and, in the same send, fires two background requests (memory extraction and conversation analysis) and keeps a watchdog timer running. "Load failed" is the browser's wording for a fetch that never completed, so the most likely source is the stream socket closing after the text finished, or a background request failing, rather than the reply itself failing. This cause is not yet confirmed.

Plan:
- First confirm which request fails: check the chat and analysis function logs for the affected user and reproduce a send in the preview while watching the network panel.
- Then make the error handling honest either way: if the assistant reply already streamed successfully, never show a destructive "Connection issue" toast. Only surface an error when nothing was received, and drop the raw browser text ("Load failed") in favour of a plain retry message.
- Make sure the background analysis and memory calls can never surface a toast, and clear the watchdog as soon as the stream ends so a late abort cannot fire.

## 2. Remove the post-check-in card on the dashboard

The "Logged for today - Okay. / My Relationship - Unsure / Add more detail" block is the saved state of the dashboard quick check-in card. It will be removed so nothing renders in that slot once the day's check-in exists; the dashboard simply moves on to the rest of the day's content.

## 3. "Your mental wellbeing journey" layout

Below the "Each part of your wellbeing" section, the remaining entries (What may be influencing it, Your focus, Support, and the month-by-month/share/detail entry points) are currently full-width stacked cards. They will be re-laid out as a two-column tile grid matching the dashboard tiles: rounded card, small circular icon, title, one-line description, single column on small phones and two columns from there up. Longer sections that are not tiles (month-by-month story, share with therapist, See the detail) stay full width beneath the grid.

## Technical notes

- `src/hooks/useSupportChat.ts`: gate the catch-block toast on whether any chunk was received; sanitise the description; ensure `analyze-conversation` and memory calls stay silent.
- `src/components/dashboard/QuickCheckInCard.tsx`: return `null` for the `saved` branch and remove the now-unused face/tag derivation.
- `src/pages/Growth.tsx`: wrap the post-wellbeing links in a `grid grid-cols-1 sm:grid-cols-2 gap-3` of icon tiles reusing the existing card tokens (no new colours).
