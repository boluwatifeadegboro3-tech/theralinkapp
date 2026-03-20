
## 5 focused changes

### What needs to change

1. **"I'm Spiraling" button too close to the footer** — On mobile, the button is at `bottom-[5.5rem]` which sits just above the nav bar. The image shows it's nearly touching the nav. Need to raise it to `bottom-[7rem]` to create breathing room.

2. **"Chat with Thera" card above Between-session support — remove it** — In Layer 2 of Dashboard, there's a dedicated "Chat with Thera" card. The user wants this removed since Chat with Thera already lives inside the "Between-session support" grid tiles.

3. **"Chat with Thera" tile should be IN the Between-session support grid** — It's already there in `SUPPORT_TILES` with id `'thera'`. This is already correct — no change needed here. The removal of the separate card above is the main fix.

4. **AI Insights in Progress page → move into Chat with Thera** — Remove Section 6 (AI Insights with PremiumGate + AIInsightsPanel) from `Progress.tsx`. Instead, add an "AI Insights" tab/section inside `SupportChatContainer` — a collapsible panel above the chat suggestions on the welcome screen that shows `AIInsightsPanel`. When there are no messages, the empty state shows AI Insights as a contextual panel before the user types, framed as "Your personal insights" so Thera can reference them. This makes Chat with Thera feel intelligent/personalized.

5. **Greeting personalisation** — `displayName` is already computed as `profile?.nickname || (profile as any)?.full_name?.split(' ')[0] || null`. The issue is that if both are null (no nickname, no full_name), greeting is just "Good morning" without a name. Since this is set during onboarding, the fix is to also check `profile?.email` as a last resort and strip the domain (e.g. `john@gmail.com` → `John`). This ensures a name always shows.

---

### Implementation detail

**Change 1 — EmergencyRegulationButton spacing**
`src/components/emergency/EmergencyRegulationButton.tsx` line 40:
- Change `bottom-[5.5rem]` → `bottom-[8rem]` to give clear separation from the nav bar (nav is ~68px, so 8rem = 128px gives ~60px of breathing room)

**Change 2 — Remove Chat with Thera card from Dashboard Layer 2**
`src/pages/Dashboard.tsx` — In Layer 2 section (lines ~355-384):
- Keep the "Daily motivation" card
- Remove the entire "Chat with Thera card" div (lines ~368-382)
- The section label `aria-label="Your daily support"` can stay just wrapping the motivation card, or we keep the motivation card standalone without a wrapper section

**Change 3 — AI Insights inside SupportChatContainer**
`src/components/support/SupportChatContainer.tsx`:
- Import `AIInsightsPanel` from `@/components/dashboard/AIInsightsPanel`
- Import `PremiumGate` from `@/components/subscription`
- In the welcome state (when `messages.length === 0`), add a collapsible "Your insights" panel above the suggestion grid:
```tsx
<div className="w-full max-w-xl mb-4">
  <PremiumGate feature="ai_insights" compact>
    <AIInsightsPanel maxInsights={3} compact showHeader={false} />
  </PremiumGate>
</div>
```
This sits between the greeting and the suggestion chips so Thera's empty state feels smart.

**Change 4 — Remove AI Insights section from Progress page**
`src/pages/Progress.tsx`:
- Remove Section 6 entirely (lines 296-301): the `<Section icon={<Sparkles>} title="AI Insights">` block
- Remove `AIInsightsPanel` import
- Remove `Sparkles` from lucide imports if unused

**Change 5 — Greeting email fallback**
`src/pages/Dashboard.tsx` line 246:
```tsx
const displayName = profile?.nickname 
  || (profile as any)?.full_name?.split(' ')[0] 
  || (profile as any)?.email?.split('@')[0]?.split('.')[0] 
  || null;
```
This way even a bare email gives a first name token.

---

### Files changed
| File | Change |
|---|---|
| `src/components/emergency/EmergencyRegulationButton.tsx` | Raise button position to `bottom-[8rem]` on mobile |
| `src/pages/Dashboard.tsx` | Remove Chat with Thera card from Layer 2; email fallback for greeting |
| `src/components/support/SupportChatContainer.tsx` | Add AI Insights panel in welcome empty state |
| `src/pages/Progress.tsx` | Remove AI Insights section (Section 6) |
