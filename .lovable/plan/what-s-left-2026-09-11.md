# What's left

Done so far: the reload bug, scroll position on return to the dashboard, the completion flow after today's focus ("Done for today", how it felt, what next), focus changed only from Profile > Focus areas, Manageability and Connection removed, the "My therapists" list for multiple connections, and the content security policy.

Four pieces remain.

## 1. Your Mental Wellbeing Journey — calmer layout

Reorganise the page into four clearly separated blocks, one idea each, with generous spacing:

```text
Where you are now     score + how mood has been
What's moved          a short list of what's improved or slipped
Your months           timeline and month in review
Deeper detail         everything else, collapsed until opened
```

Anything currently competing at the same visual level moves into the collapsed block, so the page opens quiet and readable.

## 2. Therapist title

The title a therapist chose at sign-up is stored, and their public profile shows it, but there is no place for them to change it afterwards. Add an editable title field to their own profile settings, and make sure every greeting and heading uses that saved title rather than assuming "Dr".

## 3. Therapist emails for every kind of contact

Connection requests already email the therapist and respect their switch. Session requests email but do not check the therapist's notification switches. Messages email on a delayed sweep. Work: make session requests respect the same switches, and confirm all three paths reach the therapist's own address with nothing beyond a first name and a sign-in link.

## 4. Security pass

- Confirm no key beyond the public one exists in browser code.
- Confirm row-level security is on for every table holding personal data and each policy scopes rows to the signed-in person.
- Confirm every server function re-checks ownership before reading or writing, and that no request can set or change an owner id.
- Screen-by-screen check that each screen only ever reads the signed-in person's own data.
- Validate every input on the server as well as in the form; confirm written text is always shown as text, never as markup.
- Restrict file uploads by type and size; trim responses to the fields each screen needs.

## Technical notes

- `Growth.tsx`: regroup existing tiles into the four blocks; collapse the remainder behind a disclosure.
- `profiles.professional_title` already exists and is read by `src/lib/therapistName.ts`; add the edit control in the therapist profile settings and save on change.
- `notify-therapist-session-request`: add the `notification_preferences` check used by `notify-therapist-client-request`.
- Security pass: run the linter and a policy/grant review per table, then a pass over `supabase/functions/*` for ownership checks.
