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
