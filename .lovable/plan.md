
## Fix Get Started Checklist: Positioning & Broken Routes

### Two issues to fix:

**Issue 1 — Wrong route paths (causing 404)**

The checklist uses incorrect routes that don't match the app's actual router config:

| Current (broken) | Correct |
|---|---|
| `/thera` | `/support-chat` |
| `/skills` | `/skill-library` |
| `/settings` | `/profile` |
| `/check-in` | `/check-in` ✓ |
| `/circles` | `/circles` ✓ |

Also add more relevant items to cover key features users need to discover:
- `Find a Therapist` → `/therapists`
- `Explore Tracks` → `/tracks`
- `Write in Journal` → `/journal`

**Issue 2 — Positioning conflict**

The checklist is at `fixed bottom-20 md:bottom-6 right-4` — this stacks directly behind the "I'm spiraling" button (`bottom-36 right-4`) and the feedback button (`bottom-20 right-4`).

**Fix**: Move the checklist to the **bottom-left** of the screen instead: `fixed bottom-20 md:bottom-6 left-4`. This keeps it clear of all right-side floating elements (I'm spiraling, Get Help, Feedback buttons) and is a natural position for a "progress/guide" widget.

### File changed
**`src/components/onboarding/GettingStartedChecklist.tsx`** — fix routes + reposition to left side + expand items list
