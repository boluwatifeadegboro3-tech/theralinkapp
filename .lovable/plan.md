

# External Clients — Let Therapists Manage All Their Clients

## Overview

Currently, therapists can only work with clients who have a TheraLink account. This plan adds support for **external clients** — people the therapist works with who may or may not be on the platform. Therapists get the full clinical toolkit (notes, assignments, scheduling) for all clients, with an optional invite to join TheraLink.

## Architecture

```text
┌─────────────────────┐
│  external_clients    │  ← New table: name, email, phone, notes
│  (therapist-owned)   │     Therapist can CRUD their own records
└────────┬────────────┘
         │ external_client_id (nullable FK)
         ▼
┌─────────────────────┐
│  therapist_clients   │  ← Existing table
│  client_user_id      │     Now NULLABLE (was required)
│  external_client_id  │     New nullable FK
│  is_external         │     Computed: external_client_id IS NOT NULL
└─────────────────────┘
         │
    therapist_client_id (existing FK)
         ▼
┌──────────────────────────────────┐
│ session_notes, assignments,      │  ← No changes needed
│ messages, video_sessions, etc.   │     They already reference
└──────────────────────────────────┘     therapist_client_id
```

## Database Changes (1 migration)

### 1. Create `external_clients` table
- `id` UUID PK
- `therapist_user_id` UUID NOT NULL (FK to auth.users)
- `display_name` TEXT NOT NULL
- `email` TEXT (nullable — for optional invite)
- `phone` TEXT (nullable)
- `notes` TEXT (nullable — private therapist notes)
- `created_at` TIMESTAMPTZ
- RLS: therapist can only CRUD their own records

### 2. Alter `therapist_clients`
- Make `client_user_id` NULLABLE
- Add `external_client_id` UUID nullable FK → `external_clients.id`
- Add CHECK: exactly one of `client_user_id` or `external_client_id` must be set
- Update `therapist_can_view_client()` — no change needed (only used for internal clients)

### 3. Update `get_client_profile_for_therapist` RPC
- When `client_user_id` is NULL, return data from `external_clients` instead of `profiles`

### 4. Add `convert_external_to_internal` RPC
- When an external client signs up and accepts an invite, link the `therapist_clients` row to the real user ID and clear `external_client_id`

### 5. Update `get_therapist_client_count` to count both types

## Code Changes

### 1. Update `Client` type (`src/components/therapist/types.ts`)
- Make `client_user_id` optional
- Add `external_client_id?: string`, `is_external?: boolean`

### 2. Update `InviteClientDialog` → `AddClientDialog`
- Add tabs: "Invite existing user" (current flow) and "Add external client" (new: name + optional email)
- External client creation: insert into `external_clients`, then insert into `therapist_clients`

### 3. Update `Therapist.tsx` fetch logic
- Fetch external clients alongside internal ones
- Merge into unified client list with `is_external` flag

### 4. Update `ClientsTab`, `ClientListTable`, `ClientCard`
- Show external badge for non-platform clients
- For external clients: hide chat/messaging (no account), show "Invite to TheraLink" button
- Session notes, assignments, scheduling all work the same (via `therapist_client_id`)

### 5. Update `TherapistClient.tsx` (client detail page)
- Handle external client profile display (from `external_clients` table instead of `profiles`)
- Disable features that require a platform account (in-app messaging, check-in data viewing)
- Keep session notes, SOAP notes, assignments, video scheduling functional

### 6. Update subscription client count
- `get_therapist_client_count` counts both internal and external active clients against the tier limit

## What Works for External Clients
- Session notes & SOAP notes
- Homework assignments (therapist tracks completion manually)
- Video session scheduling
- Session prep AI summaries (based on notes)
- Clinical timeline

## What's Disabled for External Clients
- In-app messaging (no account to receive)
- Viewing check-ins, mood data, risk flags (client not using the app)
- Push notifications to client

## Files Modified
- **New migration**: `external_clients` table, `therapist_clients` alterations, RPC updates
- `src/components/therapist/types.ts` — updated Client interface
- `src/components/therapist/InviteClientDialog.tsx` → renamed to `AddClientDialog.tsx`
- `src/pages/Therapist.tsx` — fetch + merge logic
- `src/components/therapist/ClientsTab.tsx` — external client badge + invite CTA
- `src/components/therapist/ClientListTable.tsx` — external indicator
- `src/components/therapist/ClientCard.tsx` — conditional feature buttons
- `src/pages/TherapistClient.tsx` — external client profile handling

