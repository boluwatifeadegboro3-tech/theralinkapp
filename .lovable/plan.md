## Diagnosis

The invitation link the therapist clicked
(`https://theralinkapp.me/invite/a83f021c1927d2ed9dcc0d2a90e36c38`) shows
"This invitation link isn't valid" because of a **type mismatch** between the
token stored in the database and the RPC used to look it up.

- `therapist_invite_tokens.token` is stored as **TEXT** (32 lowercase hex chars,
  no dashes — e.g. `a83f021c1927d2ed9dcc0d2a90e36c38`). Confirmed live in the
  database: the token exists, is unused, and does not expire until July 19.
- The RPCs `public.lookup_invite_token(p_token uuid)` and
  `public.accept_invite_token(p_token uuid)` both declare the parameter as
  **UUID**. Postgres accepts the 32-hex string as a uuid input, but the
  comparison `t.token = p_token` then coerces the uuid back to text in its
  canonical dashed form (`a83f021c-1927-d2ed-9dcc-0d2a90e36c38`), which no
  longer matches the un-dashed value stored in the column.
- Result: `lookup_invite_token` returns zero rows → `Invitation.tsx` falls into
  the `not-found` state → the "This invitation link isn't valid" card. The
  same mismatch would block `accept_invite_token` even if the user got past
  the verify step.

The newer `client_invitations` flow (`verify_client_invitation` on `text`)
already works. Only the legacy `therapist_invite_tokens` path (used by
`send-external-client-invite` and `invite-or-attach-client` — the flows that
actually generate this style of token) is broken.

## Fix

Single migration that changes both legacy RPCs to accept **TEXT** so the
comparison is text-to-text and matches the stored value exactly.

```sql
-- lookup_invite_token: text param, text comparison
DROP FUNCTION IF EXISTS public.lookup_invite_token(uuid);
CREATE OR REPLACE FUNCTION public.lookup_invite_token(p_token text)
RETURNS TABLE(therapist_user_id uuid, used_by uuid, expires_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT t.therapist_user_id, t.used_by, t.expires_at
  FROM public.therapist_invite_tokens t
  WHERE t.token = p_token
  LIMIT 1;
END;
$$;
GRANT EXECUTE ON FUNCTION public.lookup_invite_token(text) TO anon, authenticated;

-- accept_invite_token: text param, text comparison
DROP FUNCTION IF EXISTS public.accept_invite_token(uuid);
CREATE OR REPLACE FUNCTION public.accept_invite_token(p_token text)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_therapist_id uuid;
  v_used_by uuid;
  v_expires_at timestamptz;
BEGIN
  SELECT t.therapist_user_id, t.used_by, t.expires_at
    INTO v_therapist_id, v_used_by, v_expires_at
  FROM public.therapist_invite_tokens t
  WHERE t.token = p_token;

  IF v_therapist_id IS NULL THEN RAISE EXCEPTION 'Invalid invite token'; END IF;
  IF v_used_by IS NOT NULL THEN RAISE EXCEPTION 'Token already used'; END IF;
  IF v_expires_at < now() THEN RAISE EXCEPTION 'Token expired'; END IF;

  UPDATE public.therapist_invite_tokens
     SET used_by = auth.uid()
   WHERE token = p_token;

  INSERT INTO public.therapist_clients (therapist_user_id, client_user_id, status, connected_at)
  VALUES (v_therapist_id, auth.uid(), 'active', now())
  ON CONFLICT DO NOTHING;

  RETURN v_therapist_id;
END;
$$;
GRANT EXECUTE ON FUNCTION public.accept_invite_token(text) TO authenticated;
```

No frontend changes needed — `Invitation.tsx` already passes the raw string
token to both RPCs; PostgREST will bind to the new `text` overload.

## Verification

After the migration runs:
1. Re-open `https://theralinkapp.me/invite/a83f021c1927d2ed9dcc0d2a90e36c38`
   while signed in as the invited client — the invitation card should load
   with the therapist's name and Accept / Decline actions.
2. Tap Accept → user is routed to `/my-therapist`, `therapist_invite_tokens.used_by`
   is filled, and a `therapist_clients` row appears with status `active`.
3. Existing `client_invitations`-based invites (from `send-client-invitation`)
   continue to work unchanged.

## Out of scope

- The root-domain 404 screenshot (`theralinkapp.me/` with no path) is a
  separate concern — it's the SPA's `NotFound` route reacting to a URL that
  actually has no path, not the invite bug. I'll only address it if you
  confirm you also want that investigated.
