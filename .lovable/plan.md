## Problems

1. **Same destination regardless of choice (IMG_4848).** Picking "Calm my body", "Make sense of it", or "Feel heard" all lead to the same tailored summary screen that just reorders the same three cards. The user wants each choice to take them where they actually need to go.
2. **"Start a Guided Track" 404 (IMG_4847).** The card links to `/skills`, but no such route exists. The Guided Tracks page is mounted at `/tracks` (see `src/App.tsx`).

## Changes (UI only, `src/pages/CheckIn.tsx`)

### 1. Route directly from the need step

On `step === 'need'`, change the "See what might help" button to call `completeAndSave({ goToTailored: false })` and then `navigate(...)` to the route matching the selected `needType`:

- `calm_body`  → `/moments/ground`
- `make_sense` → `/thera`
- `be_heard`   → `/journal?compose=1`

The check-in is still saved (so `feeling_tags: [needType]` persists for the therapist digest), but the user lands directly on the action that matches how they feel — no extra summary screen in between.

### 2. Repurpose the `tailored` step as a lightweight "more options" screen

The `tailored` step stays in the code (still reachable from any future "see other options" entry), but its primary card is removed (since the user has already been routed to it). It becomes:

- Eyebrow: "Other things that might help"
- Two cards for the non-selected need types
- One card: "Start a Guided Track" → `/tracks` (fixes the 404)
- Footer: `Back`, `I'm done`, `Continue to Dashboard`

### 3. Fix the `/skills` link

Replace `navigate('/skills')` on the Guided Track card with `navigate('/tracks')`.

## Out of scope

- No backend, no edge-function, no save-logic changes beyond reading `needType` to pick the route.
- No changes to mood, heaviness, helped, intensity, quick, open, pick, or done steps.
- No new routes, components, or copy beyond what's listed.
