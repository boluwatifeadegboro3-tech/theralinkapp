

# Add User Feedback Tab to Admin Console

## Overview
Add a new "Feedback" tab in the Admin Console so admins can view all user-submitted feedback (bug reports, feature suggestions, etc.) from the `user_feedback` table.

## Circle Participation -- How It Works
The "Circle Participation" card shows membership data from the `circle_members` table:
- **Active**: Users currently participating in circles (status = "active")
- **Waitlist**: Users waiting for a spot to open (total minus active)
- **Top Circles**: Ranked by member count. The repeated "Anxiety Reset Circle" entries are separate circle instances (labels A, B, C) -- each runs independently with its own members and moderator

No changes needed here -- it is working as designed.

---

## New: Feedback Tab

### New File: `src/components/admin/FeedbackTab.tsx`
A new tab component that:
- Fetches all rows from `user_feedback` (admins have SELECT access via RLS)
- Displays each submission as a card showing:
  - Feedback type badge (Bug Report / Feature Suggestion / Other)
  - The message text
  - Page URL where it was submitted
  - Timestamp
  - User email (joined from profiles)
- Includes a filter by type (All / Bug / Suggestion / Other)
- Sorted by newest first

### Modified: `src/components/admin/index.ts`
- Export the new `FeedbackTab` component

### Modified: `src/pages/Admin.tsx`
- Add a "Feedback" tab trigger (with MessageSquare icon) to the TabsList
- Add corresponding `TabsContent` rendering `FeedbackTab`

### Technical Details

The `user_feedback` table already has an RLS policy granting admins SELECT access:
```
"Admins can view all feedback" FOR SELECT USING (has_role(auth.uid(), 'admin'))
```

No database changes needed. The component will query:
```typescript
const { data } = await supabase
  .from('user_feedback')
  .select('*')
  .order('created_at', { ascending: false });
```

User emails will be looked up from the `profiles` array already fetched in the Admin page, avoiding extra queries.

### Files
- **New**: `src/components/admin/FeedbackTab.tsx`
- **Modified**: `src/components/admin/index.ts`, `src/pages/Admin.tsx`

