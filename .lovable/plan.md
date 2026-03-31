

## Fix: Therapist Console Chat Not Working

### Problem
The chat system is fully built (ChatDrawer, ChatWindow, useTherapistClientChat) but never gets triggered from the Therapist page. Specifically:
- `setChatClient` and `setChatOpen` are defined in `Therapist.tsx` but **never called**
- The `ClientDetailSheet` navigates to `/therapist?tab=clients&chat=<id>` but the page never reads URL params
- The `ClientListTable` and `ClientTriageList` only support `onSelectClient` (opens detail sheet), with no direct chat action
- The `ClientsTab` component (which has `onChat` prop) is **not used** in the current page layout

### Solution
Wire up the chat by:
1. Reading URL params to open chat when navigated from `ClientDetailSheet`
2. Adding a chat button to the client list/triage UI so therapists can message clients directly

### Changes

#### 1. `src/pages/Therapist.tsx` — Read URL params + wire up chat handlers

- Import `useSearchParams` from react-router-dom
- Add a `useEffect` that reads `chat` param from the URL, finds the matching client, and calls `setChatClient` + `setChatOpen(true)`
- Clean up the URL param after opening the chat
- Create a `handleOpenChat` callback that sets `chatClient` and opens the drawer
- Also handle `setChatOpen(false)` properly to clear `chatClient`

#### 2. `src/components/therapist/ClientDetailSheet.tsx` — Fix chat button

- Instead of navigating to a URL, accept an `onChat` callback prop
- Call `onChat({ therapistClientId, name })` directly, which avoids the URL param dance and works immediately

#### 3. `src/components/therapist/ClientListTable.tsx` — Add chat action

- Add optional `onChat` prop
- Add a small chat icon button to each client row so therapists can open chat directly from the list without opening the detail sheet first

#### 4. `src/components/therapist/ClientTriageList.tsx` — Add chat action

- Same pattern: optional `onChat` prop with a chat icon button on each triage card

### Files

| File | Change |
|---|---|
| `src/pages/Therapist.tsx` | Read URL params, create `handleOpenChat`, pass to child components |
| `src/components/therapist/ClientDetailSheet.tsx` | Add `onChat` prop, replace navigate with direct callback |
| `src/components/therapist/ClientListTable.tsx` | Add optional `onChat` prop + chat button per row |
| `src/components/therapist/ClientTriageList.tsx` | Add optional `onChat` prop + chat button per card |

