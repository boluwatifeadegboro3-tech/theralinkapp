# Therapist console rules
- Client CSV imports open from ClientsTab and persist only through import_external_clients; server-side ownership and deduplication keep roster migration private and idempotent.
- Therapist client deep links hold their selected client until the roster arrives and consume it once, so invite acceptance opens the exact client without restoring removed query parameters.
- TherapistBillingHub previews owned session charges and explicitly marked samples; samples never invent diagnoses or payments, and saved practitioner credentials refresh the preview.
- `therapist_treatment_plans` is therapist-written, client-readable only when shared; no-client Workspace shows an empty state, never sample data.
- Everything a therapist shares with a client goes through `shareWithClients` (src/lib/shareWithClient.ts) and the one CreateAssignmentDialog form; SuggestResourceDialog is only its single-client wrapper, so notifications and due reminders apply to every share.
- A fresh load of /therapist with only a stale `view=` opens the dashboard; links carrying client, section, tab or chat keep their destination.
- Therapist homework/suggestions may carry an outside `resource_url` (http/https only, DB-checked); `external_link` items open that link in a new tab via `opensExternally`, never a Theralink route.
- Therapist coping plans live in `therapist_coping_plans` (one per therapist–client pair; writes need an active connection, clients read-only) so plans stay owned by the clinician and private to the pair.
- Session topics use `session_agenda_items` owned by an active therapist–client connection; both participants can mark discussion status while identity is immutable and only authors can delete, preserving continuity without sharing across clinicians.
- Workspace Plan holds only the treatment plan, tracked goals and coping plan; legacy milestones/private notes render only where already saved, so no client's earlier notes disappear.
- Workspace Notes context shows check-ins and safety flags only (no questionnaire scores); SessionPrepTab keeps the brief's sections in the order the server returns them.
- The brief's second section carries dated lines from earlier session notes (`earlierSessions` in generate-session-prep), so long-running threads are not lost between sessions.
- Console home Book buttons open the client picker then `ScheduleVideoModal` (HomeView), so booking rules stay in the one scheduling form.
- A full plan refuses new connections in the database functions themselves (`_client_connection_blocked`), which return a soft `client_limit_reached`/NULL instead of raising so the once-a-day `client_limit_attempt` notice (`_note_client_limit_attempt`) is not rolled back.
- The workspace writes `view`, `client` and `wtab` to the address only when the client or section changes (never on address changes), and reads them on mount, so reload restores the place and Back to Home is not undone.

- The example client is a real `external_clients` row flagged `is_demo` (made only by `add_example_client`, no email address stored, removed by `dismiss_demo_client`); every client count and capacity check excludes `is_demo`, so it never uses a plan place or sends an email.
- A `client_message` notification opens `/therapist?chat=<relationship id>`; `/therapist/client/:id` takes a client's user id, never a relationship id.
- One client's page (`TherapistWorkspace`) has four sections: Session, Shared, Notes, Plan. The brief (`wtab=brief`, opened from the green card on Session) and Payments (`wtab=payments`, under More options) are pages of their own that Back steps out of, so the first screen stays short. Payments never show or ask for clinical codes.
