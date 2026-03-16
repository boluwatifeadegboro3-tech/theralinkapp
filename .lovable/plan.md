
## What needs to change

The user wants therapists to access ALL features in the Therapist Console (AI Session Prep, Scheduling/Availability) without needing a paid plan. The only thing that should remain gated is the **number of clients** — free tier stays at 3, paying tiers get more.

### Current behaviour
- AI Session Prep → locked behind `TherapistFeatureGate requiredTier="starter"`
- Scheduling & Availability → locked behind `TherapistFeatureGate requiredTier="pro"`
- Free tier client limit → 3

### Target behaviour
- AI Session Prep → fully unlocked for all therapists
- Scheduling & Availability → fully unlocked for all therapists
- Free tier client limit → still 3 (unchanged)
- Starter → 20 clients
- Pro → Unlimited clients
- Subscription upgrade prompt still appears when the client limit is hit

### Files to change

**1. `src/pages/Therapist.tsx`**
Remove the `<TherapistFeatureGate requiredTier="starter">` wrapper around the AI Session Prep tab, exposing the `<SessionPrepTab>` component directly.

**2. `src/components/therapist/TherapistWorkspace.tsx`**
Remove the `<TherapistFeatureGate requiredTier="pro">` wrapper around the Scheduling & Availability tab, exposing `<TherapistAvailabilityManager>` directly.

**3. `src/lib/therapistSubscription.ts`**
Update the `free` tier feature list copy to reflect that all features are included — only clients are limited. No logic changes needed, just the marketing copy in `features[]`.

No backend changes needed — the `check-therapist-subscription` edge function already correctly enforces the client limit; the feature gates are purely client-side UI wrappers.
