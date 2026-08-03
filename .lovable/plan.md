# Fix the invitation system, then redesign the public therapist profile

## What is actually broken (confirmed by inspecting the database and code)

1. **The therapist email invite 404s.** `send-client-therapist-invite` sends people to `/join-therapist?invite=<token>`. That route does not exist in the app — the only invite routes are `/invite/:token` and `/join/:token`.
2. **There is no way for a therapist to accept a client's invitation at all.** Those invites live in their own table (`client_therapist_invites`) and nothing in the app or database ever reads or accepts them. Even without the 404 the link would be a dead end.
3. **The "Could not accept invitation" foreign key error.** Connections point at the `profiles` table. When someone accepts right after signing up, their profile row may not exist yet, so the insert fails with the constraint error in the screenshot.
4. **"We couldn't match that code" on fresh codes.** The short code shown to therapists is the last 8 characters of their invite token, uppercased. The client-side matching tries three different lookups in the browser and gives up silently on several failure paths, so a valid code can still fall through to the generic error. There is also no lookup at all for a short code belonging to the newer invitation type.

## The fix

### 1. Database (one migration)

- `ensure_own_profile()` — creates the signed-in person's profile row if it is missing. Called before every connection insert, which removes the foreign key error for good.
- `redeem_invite_code(code)` — one forgiving entry point. Accepts a full invite link, a full token, or a short code in any case, tries the modern invitation, then the exact legacy token, then a unique short-code suffix match, and returns a specific reason (`expired`, `email_mismatch`, `already used`, `not_found`) instead of failing silently.
- `accept_client_therapist_invite(token)` and `lookup_client_therapist_invite(token)` — the missing therapist-side path, so a therapist who clicks a client's email invite can see who invited them and connect.
- The existing `accept_client_invitation` and `accept_invite_token` get the profile guard added.

### 2. Invite links and routes

- Add a `/join-therapist` route that reads `?invite=` and renders the therapist-side accept screen (keeps already-sent emails working).
- New page: shows "\<Client\> invited you to connect on Theralink", their note, and Accept / Not now. If signed out it routes through sign in and returns to the same link. If the signed-in account is not yet an approved therapist it explains that and links to the therapist application.
- `send-client-therapist-invite` switches to the new URL shape.

### 3. Invite code error flow (onboarding)

- Replace the red toast with inline text directly beneath the code field.
- Wording stays calm: "That code didn't match. Check it, or ask your therapist to resend it — you can also add it later in Settings."
- Two buttons under the message: **Try again** (clears and refocuses the field) and **Skip for now** (continues onboarding, no connection).
- Specific reasons (expired, sent to a different email, already used, therapist not verified yet) render in the same inline spot rather than as an alarming banner.
- Onboarding calls the single `redeem_invite_code` instead of chaining three RPCs in the browser.

### 4. "Connect to therapist" in Settings

- New section in Settings for clients with no therapist: paste an invite code or link, same inline validation and success state as onboarding.
- When already connected it shows the therapist's name and the existing disconnect option instead.

### 5. Public therapist profile redesign (Find a Therapist)

Rebuild `TherapistProfilePage.tsx` into a clear, scannable sequence:

- **Hero** — photo, name, credentials, verified and LGBTQ+ affirming badges, location and session format, rate, primary "Request connection" action.
- **About** — their own words, plain paragraphs.
- **Areas I can help with** — focus areas as chips, including custom ones.
- **How I work** — modalities and approach.
- **Credentials** — registration body, qualifications, years in practice.
- **Practical information** — fees, availability, languages, online/in person, who they work with.
- **Inclusivity and specialist badges** — grouped at the end.
- Reviews stay where they are, below the practical information.

The therapist's own **"Here's how you'll appear"** preview renders the exact same components with the same section order, so the preview and the live profile can never drift apart.

## Technical notes

- Migration adds/replaces five database functions; no schema or table changes.
- Frontend: `src/pages/Onboarding.tsx`, a new `src/pages/JoinTherapistInvite.tsx`, `src/App.tsx` routes, a new `ConnectTherapistCard` in Settings, `src/pages/TherapistProfilePage.tsx` and the therapist preview component.
- Edge function: `send-client-therapist-invite` URL change, redeploy after.

## Not included here

The wider "track / manage / improve" intelligence work is a separate, larger piece. Once invitations are stable I can plan that on its own so it does not get mixed in with these fixes.
