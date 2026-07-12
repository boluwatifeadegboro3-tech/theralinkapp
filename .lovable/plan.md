## What I found

The backend invite lookup is now working: the exact token resolves correctly in the database/API. The problem you’re still seeing is that the published website is running an older invitation page bundle that only checks the newer invite table and never falls back to the legacy invite-token flow.

That means both kinds of therapist email invite can still land on the “This invitation link isn’t valid” screen until the published frontend is updated.

## Plan

1. **Keep the current backend fix**
   - Leave the text-token invite lookup/accept functions in place.
   - They already return the expected result for the token you shared.

2. **Update the frontend invite page**
   - Ensure `/invite/:token` tries the account-based invitation lookup first.
   - If that returns no invite, fall back to the legacy therapist invite-token lookup.
   - For signed-out users, show sign in/sign up instead of invalid.
   - For signed-in users on legacy tokens, connect them to the therapist and route them to “My therapist.”

3. **Remove the remaining stale legacy path risk**
   - Keep `/join/:token` redirecting into `/invite/:token`.
   - Make sure no invite email flow generates links that depend on `/join/:token`.

4. **Validate before handoff**
   - Check the local preview route `/invite/a83f021c1927d2ed9dcc0d2a90e36c38` no longer shows the invalid-link state.
   - Confirm the published bundle contains the fallback call after the change is live.

## Important note

After this is implemented, the fix still needs to be published for `theralinkapp.me`; the current custom-domain page is serving an older frontend chunk.