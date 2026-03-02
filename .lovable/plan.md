
## Fix Three Issues: Specialty Crash, Decline Email & Layout

### Issue 1 — React Error #185 When Clicking a Specialty

**Root cause**: The `Checkbox` from Radix UI inside the specialty `div` is being rendered without a proper `onCheckedChange` handler. When the user clicks the `div`, the `toggleSpecialty` call fires `setValue` to update the react-hook-form field, but Radix's internal `Checkbox` component also attempts to fire its own state change synchronously — resulting in React error #185 ("Maximum update depth exceeded" or a render-during-render invariant).

The current code uses `onClick={(e) => e.stopPropagation()}` on the Checkbox, but the Checkbox still has no `onCheckedChange` handler pointing to `toggleSpecialty`, so there's a conflict between the div's `onClick` and the uncontrolled internal Radix checkbox state.

**Fix**: Replace the Radix `Checkbox` component with a plain `div`-based checkmark indicator so the entire cell is controlled by the parent `div`'s `onClick`. This removes the conflicting state update entirely. No Radix checkbox is needed here since the whole cell is the clickable target.

**File**: `src/components/therapist/TherapistApplicationForm.tsx` — Replace `<Checkbox>` inside the specialty grid with a simple styled checkmark `div`.

---

### Issue 2 — Decline Therapist Connection Email Not Working

There are **two sub-issues**:

**2a — DB constraint violation**: The `handleResponse` function in `TherapistConnectionBanner.tsx` sets `status: 'declined'` but the `therapist_clients` table only allows values: `pending`, `active`, `paused`, `ended`. This causes the DB update to silently fail or throw an error that prevents the decline from completing at all.

**Fix**: Change `'declined'` to `'ended'` in `TherapistConnectionBanner.tsx`.

**2b — No email is sent to the therapist**: When a client declines an invitation, the therapist receives no notification. There is no edge function or call that emails the therapist about the declined connection.

**Fix**: After the `status` update succeeds, invoke the existing `send-credential-notification` function with a new type, OR create a lean `send-connection-notification` edge function that emails the therapist saying their connection invite was declined. The simplest approach is to extend the existing `send-credential-notification` edge function to also handle `connection_declined` type, or add a new one. A new dedicated edge function `send-connection-notification` is cleaner.

The email will:
- Be sent to the therapist's email
- Use `from: "Theralink <onboarding@resend.dev>"` (same as existing functions)
- Subject: "Connection Request Update"
- Body: inform the therapist that the client chose not to connect

The `TherapistConnectionBanner` will call this function after a successful decline.

---

### Issue 3 — Layout Adjustments

The "apply to be a therapist" form layout has issues:
- The specialty grid on mobile is cramped (2 columns on small screens with long text like "Trauma & PTSD")
- The step progress indicator icons are small and hard to read on mobile
- The card form doesn't use enough vertical breathing room

**Fixes**:
- Make specialty grid single column on mobile (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`)
- Add more padding to the specialty checkboxes
- Improve the progress step indicator spacing on small screens
- Add a `max-h` + `overflow-y-auto` scroll wrapper to the CardContent so the form doesn't get clipped on short screens

---

### Files Changed

| File | Change |
|------|--------|
| `src/components/therapist/TherapistApplicationForm.tsx` | Fix specialty Checkbox crash + layout improvements |
| `src/components/therapist/TherapistConnectionBanner.tsx` | Change `'declined'` → `'ended'`, call notify function after decline |
| `supabase/functions/send-connection-notification/index.ts` | **New** — edge function that emails therapist when invite is declined or accepted |
