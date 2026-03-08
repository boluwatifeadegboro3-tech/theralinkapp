
## Three Fixes

### Fix 1 — Client name saves but doesn't update in the UI

**Root cause**: `ClientCard` is `memo`'d and reads name from `client.profile.nickname`. After saving, `onNameChange` is called but:
1. `ClientsTab.tsx` doesn't accept/pass an `onNameChange` prop at all
2. `Therapist.tsx`'s `clients` state array is never mutated — `fetchData` isn't called

**Fix**:
- Add `onNameChange` prop to `ClientsTab`
- Wire it through from `Therapist.tsx` with a handler that updates the local `clients` state immutably (avoids a full refetch)
- In `ClientCard`, also update the `clientName` derivation to prefer a local override state that gets set immediately on save (optimistic update), so the UI updates instantly without waiting for the parent re-render

```tsx
// Therapist.tsx — handler
const handleNameChange = (clientUserId: string, newName: string) => {
  setClients(prev => prev.map(c =>
    c.client_user_id === clientUserId
      ? { ...c, profile: { ...c.profile, nickname: newName } }
      : c
  ));
};
```

In `ClientCard` — add local `displayName` state initialized from prop, updated optimistically on save:
```tsx
const [displayName, setDisplayName] = useState<string | null>(null);
const clientName = displayName ?? client.profile.nickname ?? 'Client';
// In saveName: setDisplayName(trimmed) before calling onNameChange
```

---

### Fix 2 — Video session location clarity

Sessions use **Jitsi Meet** (`meet.jit.si`). The `VideoSessionCard` "Join" button opens `https://meet.jit.si/{roomName}` in a new tab. This works but users don't know where the meeting happens.

**Fix**:
- Update `VideoSessionCard` to add a subtle info line: "Session takes place in your browser via Jitsi Meet" with a small external link icon
- Update `ScheduleVideoModal` to include a note: "A secure video link will be generated. Both parties join from their browser — no app required."
- Make the "Join" button label more explicit: "Join in Browser"

No backend changes needed.

---

### Fix 3 — Feature access gating by therapist subscription tier

Currently **no tabs are gated** — a therapist on the free tier can use the Workspace, Insights, Session Prep, and Scheduling tools without restriction. Per the tier structure:

| Feature | Minimum Tier |
|---|---|
| Session Notes / Workspace | Starter (£29/mo) |
| AI Session Prep | Starter |
| Insight Dashboard / Analytics | Starter |
| Scheduling / Availability | Pro (£79/mo) |
| Progress Reports (PDF) | Pro |

**Fix**: Create a `TherapistFeatureGate` component (similar to `PremiumGate`) that wraps restricted tab content. It reads from `useTherapistSubscription` and shows an upgrade CTA if the tier is insufficient.

```tsx
// TherapistFeatureGate.tsx
export function TherapistFeatureGate({ requiredTier, children, featureName }) {
  const { status, loading } = useTherapistSubscription();
  if (loading || meetsRequirement(status?.tier, requiredTier)) return <>{children}</>;
  return <UpgradeCard featureName={featureName} requiredTier={requiredTier} />;
}
```

Tier hierarchy: `free < starter < pro < enterprise`

Apply in `Therapist.tsx` TabsContent:
- `session-prep` and `workspace` → requires `starter`
- `insights` → requires `starter`
- Availability sub-tab inside `TherapistWorkspace` → requires `pro` (handled inside the Workspace)

Also clarify: the **client** subscription enforcement is already handled by `PremiumGate` throughout the app. No changes needed there.

---

## Files to change

| File | Change |
|---|---|
| `src/components/therapist/ClientCard.tsx` | Add local `displayName` state for optimistic name update |
| `src/components/therapist/ClientsTab.tsx` | Add `onNameChange` prop, pass to `ClientCard` |
| `src/pages/Therapist.tsx` | Add `handleNameChange` state updater, pass to `ClientsTab` |
| `src/components/communication/VideoSessionCard.tsx` | Add "joins in browser via Jitsi" info line; rename Join button |
| `src/components/communication/ScheduleVideoModal.tsx` | Add info note about how video works |
| `src/components/therapist/TherapistFeatureGate.tsx` (NEW) | Tier-based access gate component |
| `src/pages/Therapist.tsx` | Wrap workspace/session-prep/insights tabs with `TherapistFeatureGate` |
| `src/components/therapist/TherapistWorkspace.tsx` | Gate the Availability sub-tab to Pro tier |
