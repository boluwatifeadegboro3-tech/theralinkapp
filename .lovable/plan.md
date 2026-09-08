# Focus, journey clean-up, navigation fixes, security pass and therapist connections

Six workstreams, built in this order so the visible fixes land first.

## 1. Today's Focus driven only by current Focus Areas

- Today's Focus is generated from the person's **current** Focus Areas only. Anything they previously wrote and then removed is never used again — the generator receives a fresh snapshot each time, and any older stored copy for that day is replaced when Focus Areas change.
- Focus Areas become the single place to change it. The card gets a small "Change your focus areas" link that opens the Focus Areas section in Profile. No editing of the focus from the card itself.
- Every selection or free-text entry produces steps. No fixed cap: if someone selects eight things and writes a paragraph, at least one action must address each distinct thing they named. The generator is told to enumerate the items first, then produce one or more actions per item.
- Actions mix real-life steps (outside Theralink) with in-app steps, and must be time-aware — nothing that assumes daylight, open shops or other people being awake at 3am. The current local time is passed in and the wording checked against it.

### Completion flow

After all actions are marked done:

```text
Done for today.

How did that feel?
  Helpful | A little helpful | No different | Difficult | Not sure

What would you like to do next?
  Continue with my focus   -> new actions, still tied to their current focus areas
  Get other recommendations -> shown when they picked "No different" or "Difficult"
  Come back tomorrow        -> closes out the day
```

"Continue with my focus" asks for a fresh, non-repeating set of actions for the same focus areas. "Get other recommendations" asks for a different angle entirely. Both keep the same rule: every thing they selected or wrote is addressed.

## 2. Your Mental Wellbeing Journey — cleaner

- Remove the Manageability and Connection areas from the page entirely (cards, wheel spoke, trend rows, detail links).
- Reorganise into four clear, ordered blocks with generous spacing, one idea per block: **Where you are now** (score + mood summary), **What's moved** (a short trend list), **Your months** (timeline + month in review), **Deeper detail** (everything else, collapsed by default).
- Everything that is currently competing for attention at the same level gets demoted into the collapsed section, so the page opens calm and readable.

## 3. Two navigation bugs

**Unexpected reloads.** The app currently reloads itself automatically from a global error/rejection recovery handler when it sees certain runtime errors, and from a chunk-preload failure handler. These fire during normal use and while idle. Fix: only auto-recover for genuine stale-bundle failures (a failed module/chunk fetch), never for general JavaScript errors or rejected promises; the crash screen's manual reload button stays. The service worker path already offers a refresh instead of forcing one — that stays as is. Auth token refresh is checked to confirm it never triggers a navigation.

**Scroll position.** Scroll restoration exists but is attached to a scroll container while the pages actually scroll the window, and dashboard content mounts after the restore window closes. Fix: save and restore against the element that actually scrolls, and hold the restore until the dashboard's content has finished loading rather than a fixed timer, so returning from a feature lands on the same spot.

## 4. Security — access control and data protection

- Sweep frontend code for any key beyond the public one; anything else moves to a server-side secret.
- Confirm row-level security is on for every table holding personal data, and that each policy scopes rows to the signed-in person.
- Confirm every server function re-checks ownership before reading or writing, rather than trusting the request.
- Confirm no request can set or change an owner id, so nobody can write into someone else's records.
- Screen-by-screen pass confirming each one only ever reads the signed-in person's own data.

## 5. Security — input and output safety

- Confirm all database access goes through parameterised client calls, with no query text built from user input.
- Validate every input on the server as well as in the form.
- Confirm anything a person wrote is rendered as text, never as markup, wherever it is displayed back (check-ins, reflections, Thera messages, therapist notes).
- File uploads restricted by type and size.
- Trim responses to the fields the screen needs — no full personal records travelling to the browser.
- Add Content-Security-Policy alongside the existing X-Frame-Options and X-Content-Type-Options headers.

## 6. Therapist emails, titles and multiple therapists

- Email to the therapist's own address whenever they receive an in-app message, a connection request or a session request — respecting their notification switches, and containing no personal detail beyond a first name and a sign-in link.
- The greeting uses the title the therapist chose at sign-up, and that title becomes editable in their profile. Never an assumed "Dr".
- **Bug, confirmed:** the app looks up a connected therapist expecting exactly one row. With three active connections that lookup fails and the app concludes there is none — which is why "no therapist connected" appears. Fix: fetch all active connections, and add a **My therapists** section listing each connected therapist, each one opening their own working view and conversation.

## Technical notes

- `useLinkedTherapist` uses `.maybeSingle()` on `therapist_clients`; switch to a list plus a primary/first entry, and update callers. `MyTherapist.tsx` gains a therapist switcher.
- `generate-todays-focus` / `generate-focus-plan`: pass current `life_experiences` + `custom_focus_areas` + local time; drop cached rows when `focus_areas_updated_at` is newer; prompt requires per-item coverage and time-appropriate suggestions.
- `src/main.tsx`: narrow `recover()` to module/chunk load failures only; remove the generic `error`/`unhandledrejection` triggers.
- `useScrollRestoration`: bind to `window` consistently and gate the retry on data-loaded state from `useDashboardData`.
- `public/_headers`: add `Content-Security-Policy`.
- Growth page: remove `manageability` and `connection` from the dimension set and re-layout `Growth.tsx`.
