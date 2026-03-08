
## What's already built (comprehensive review)

**Clients tab**: roster, mood filters, search, risk flags, chat, video scheduling, name aliases, session detail sheet
**Assignments tab**: full CRUD, bulk complete/delete, bulk assignment creator with multi-client checklist
**Session Prep tab**: AI-generated clinical snapshots (Gemini 2.5 Flash) with copy/save-to-notes
**Workspace**: session notes (backdating, types, themes, action items), treatment goals, milestones, observations, sessions, availability
**Insights**: mood/stress trend charts, feeling tag bar chart, monthly progress PDF export
**Scheduling**: ProposeSessionDialog (3-slot proposal), SessionSlotPicker (client-side acceptance)
**Moderation tab**, Verification tab, Subscription tab — all present

---

## Gaps and genuine improvements a therapist would value

Looking at what's missing from the clinical workflow:

### 1. Client Risk Alert Centre (high value)
When a client has a risk flag, therapists currently see a red badge but have no dedicated feed of what happened. A **Risk Alert panel** that shows exactly which check-in triggered the flag, what the client wrote, and a "Mark as reviewed" action, with optionally a "Contact client" shortcut — would be very high clinical value. Currently there's no way to drill into the flag from the portal without knowing what table to look at.

### 2. Session Prep auto-caching (persist last prep per client)
Currently every time a therapist switches tabs or re-opens Session Prep, the previously generated content is gone. Persisting the most recent prep summary (in `therapist_clients.settings`) so it auto-loads on next visit would save significant time.

### 3. Quick Note from ClientCard (inline micro-note)
Currently to add a session note, the therapist must go to Workspace → select client → Notes. Adding a "Quick note" button on each ClientCard that opens a small popover to jot a brief observation right from the Clients tab would dramatically reduce friction.

### 4. Unread message badge on ClientCard (already in types but not wired)
The `Client` type already has `unreadMessages?: number` — it's never populated or shown. Wiring it to show an unread count badge on each ClientCard would allow therapists to quickly see which clients need a reply without opening each chat.

### 5. Assignment completion rate per client (in ClientDetailSheet and Insights)
Currently the ClientDetailSheet shows a count of active assignments but not how many have been completed. Showing a completion rate bar (e.g. "4/7 completed — 57%") gives therapists an instant gauge of client engagement.

### 6. Session counter / frequency tracker in StatsGrid  
The StatsGrid currently shows Active Clients / Pending Invites / Risk Flags / Assignments. There is no "Sessions this week" count that's actually computed from `therapist_client_video_sessions`. This would take 1 query and surface a key metric.

---

## What I'll propose (prioritised by impact vs. effort)

After careful review, the 3 highest-impact additions are:

### A. Risk Alert Centre tab/panel in ClientDetailSheet
Show the specific check-in data that triggered each unresolved risk flag (mood ≤ 2 OR stress ≥ 8), with a timestamp, mood/stress values, feeling tags, and a "Mark reviewed" action. Accessible from the existing red badge on the ClientCard.

### B. Session Prep caching (persist per client in `therapist_clients.settings`)
After generation, write `settings.lastPrepSummary = { content, generatedAt }` back to the row. On load, if a cached summary exists, show it immediately with a "Regenerate" button. No DB migration needed — uses the existing `settings` jsonb column.

### C. Unread message badge wired on ClientCards + StatsGrid unread counter
The `unreadMessages` field in the `Client` type is already there. Populate it in `Therapist.tsx` `fetchData` by counting `therapist_client_messages` where `read_at IS NULL AND sender_id != user.id`. Display a badge on ClientCard and a total in the StatsGrid "Unread Messages" stat (the locale key `stats.unreadMessages` already exists too).

---

## Files to change

| File | Change |
|---|---|
| `Therapist.tsx` | In `fetchData`, add a query to count unread messages per client; also persist/load session prep cache in `handleGenerateSessionPrep` |
| `SessionPrepTab.tsx` | Accept `cachedPrep: { content: string; generatedAt: Date } | null` prop; show it on mount |
| `ClientCard.tsx` | Show `unreadMessages` badge in the card's action area if > 0 |
| `TherapistStatsGrid.tsx` | Wire actual unread message total from active clients into the existing "Unread Messages" stat card |
| `ClientDetailSheet.tsx` | Add a "Risk Details" section that queries + shows the specific triggering check-in(s) for flagged clients, with "Mark reviewed" |
| `en/therapist.json` + mirrors | Add: `clients.unreadMessages`, `insights.riskDetails`, `insights.markReviewed`, `insights.triggerCheckIn`, `sessionPrep.cachedLabel` |

---

## Execution order
1. Wire unread message counts in `fetchData` + ClientCard + StatsGrid (pure data query, no migrations)
2. Session prep caching (write to + read from `settings` jsonb)
3. Risk alert details in ClientDetailSheet (new section, uses existing `get_client_risk_flags_for_therapist` RPC + joins the check-in)
4. Locale keys across all 4 locales

No DB migrations required for any of these — all use existing tables and columns.
