
The user already has a `RESEND_API_KEY` secret set in the project (confirmed in the secrets list). They now have a new API key scoped to the verified `theralinkapp.me` domain and need to update the existing secret value.

## Plan: Update the RESEND_API_KEY Secret

No code changes are needed — the edge function already uses `info@theralinkapp.me` as the sender. The only action required is updating the secret value.

1. Use the `add_secret` tool to prompt the user to paste their new Resend API key, which will overwrite the existing `RESEND_API_KEY` value.
2. Once updated, the `send-credential-notification` edge function will automatically pick up the new key on its next invocation — no redeployment needed since secrets are injected at runtime.

### Files to change
None — this is a secret update only.
