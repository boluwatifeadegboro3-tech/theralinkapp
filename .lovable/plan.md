

## Therapist-Side Tools: Gap Analysis and Build Plan

### Current State (what already exists)

| Category | Status | What's built |
|---|---|---|
| 1. Client overview | ✅ Done | `ClientDetailSheet` — mood trend, 7 check-ins, risk flags, assignments, session notes, quick actions |
| 2. Session prep | ✅ Done | `SessionPrepTab` — AI-generated summary with snapshot strip, save/copy |
| 3. Assignments | ✅ Done | `CreateAssignmentDialog` + `AssignmentsTab` — assign tracks/modules/skills/prompts, completion tracking |
| 4. Progress monitoring | ✅ Done | `TherapistInsightDashboard` — mood/stress charts, trigger frequency, tool engagement, PDF export |
| 5. Pattern detection | ❌ Missing | Client-side only (`TrendChart`). No therapist-facing pattern detection |
| 6. Session notes | ✅ Done | `SessionNotesEditor` — SOAP template, key themes, action items, history |
| 7. Outcome measurement | ⚠️ Partial | ORS/SRS just added for clients, but therapists can't view client assessment scores |
| 8. Risk awareness | ✅ Done | Risk flags, crisis alerts panel, mark-reviewed flow, `DeteriorationAlert` component |
| 9. Workflow efficiency | ⚠️ Partial | `TherapistStatsGrid` counts "needs attention" but no triage list |
| 10. Client invitation | ⚠️ Partial | Email invite only — no link, code, or QR |

### What to build (4 missing pieces)

#### A. Client Pattern Detection Panel
New component: `ClientPatternDetection.tsx`

Analyzes the client's check-in data to surface patterns like:
- Day-of-week mood patterns ("Mood dips on Sundays")
- Feeling tag correlations ("Anxiety often follows family-related tags")
- Engagement patterns ("Stops using tools after low-mood days")
- Stress triggers ("High stress clusters mid-week")

Renders as a card in `ClientDetailSheet` and optionally in `TherapistInsightDashboard`. Pure client-side computation from existing check-in data — no new database tables needed.

#### B. Therapist Triage List — "Clients Needing Review"
New component: `ClientTriageList.tsx`

A prioritised list shown at the top of the Clients tab (or as a new "Overview" sub-tab) answering "Who needs my attention this week?"

Categories:
- **Risk flags active** (highest priority)
- **Mood declining** (trend = down)
- **Low engagement** (no check-in in 7+ days)
- **Assignments overdue**

Each row: client name, reason for flagging, one-tap to open detail sheet. Sorted by urgency. No new DB queries — derived from existing `activeClients` data already loaded.

#### C. Assessment Scores Visibility for Therapists
Add to `ClientDetailSheet`: a new "Assessment History" card showing the client's recent PHQ-9, GAD-7, ORS, SRS scores with trend arrows.

Requires a new RPC function or adding a therapist-access RLS policy to `clinical_assessments` table so therapists can read their connected clients' scores. This is the only piece requiring a database migration.

#### D. Enhanced Client Invitation (Link + Code + QR)
Expand `InviteClientDialog` to offer 3 methods:
1. **Email** (existing)
2. **Invite link** — generate a unique URL the therapist can share via any channel
3. **QR code** — render the invite link as a QR code for in-person onboarding

For link/QR: generate a short token stored in `therapist_clients` or a new `therapist_invite_tokens` table, and add a `/join/:token` route that auto-connects the client.

### Technical details

**Files created:**
| File | Purpose |
|---|---|
| `src/components/therapist/ClientPatternDetection.tsx` | Pattern analysis card |
| `src/components/therapist/ClientTriageList.tsx` | "Needs review" prioritised list |

**Files modified:**
| File | Change |
|---|---|
| `src/components/therapist/ClientDetailSheet.tsx` | Add pattern detection card + assessment history card |
| `src/components/therapist/ClientsTab.tsx` | Add triage list above client grid |
| `src/components/therapist/InviteClientDialog.tsx` | Add link + QR tabs |
| `src/components/therapist/TherapistInsightDashboard.tsx` | Optionally embed pattern detection |

**Database migration:**
- RLS policy on `clinical_assessments`: allow therapists to SELECT scores for their connected clients (using existing `therapist_can_view_client` function)
- New table `therapist_invite_tokens` for link/QR invitations (token, therapist_id, expires_at, used_by)

### Implementation order
1. Client Triage List (no dependencies, high value)
2. Client Pattern Detection (no dependencies, high clinical value)
3. Assessment Scores Visibility (needs migration)
4. Enhanced Invitations (needs migration + new route)

