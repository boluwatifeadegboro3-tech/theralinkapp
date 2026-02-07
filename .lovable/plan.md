

# Plan: Improve Logout Flow and Add Disconnect Options

## Overview

Two user experience improvements:
1. Redirect users to `/auth` after logout (instead of landing page)
2. Add disconnect options for both clients and therapists

---

## Part 1: Logout Redirect to Auth Page

### Changes Required

| File | Line | Current | New |
|------|------|---------|-----|
| `src/pages/Profile.tsx` | 207 | `navigate('/')` | `navigate('/auth')` |
| `src/pages/Profile.tsx` | 375 | `navigate('/')` | `navigate('/auth')` |
| `src/components/settings/DangerZone.tsx` | 44 | `navigate('/')` | `navigate('/auth')` |

---

## Part 2: Client Disconnect Option

### File: `src/components/client/TherapistChatWidget.tsx`

Add a dropdown menu with "Disconnect from Therapist" option:

```text
+------------------------------------------+
|  Therapist Connection                     |
+------------------------------------------+
|  [Avatar] Dr. Smith                      |
|  Your therapist        [Chat] [⋮ Menu]   |
|                              └─ Disconnect|
+------------------------------------------+
```

**Implementation:**
- Add `DropdownMenu` with disconnect option
- Show confirmation dialog before disconnecting
- Update `therapist_clients` status to `'disconnected'`
- Refresh UI after disconnect

---

## Part 3: Therapist Remove Client Option

### Files to Modify

| File | Changes |
|------|---------|
| `src/components/therapist/ClientCard.tsx` | Add dropdown menu with "Remove Client" option |
| `src/components/therapist/ClientsTab.tsx` | Pass `onRemoveClient` handler to `ClientCard` |
| `src/pages/Therapist.tsx` | Add `handleRemoveClient` function |

### ClientCard UI Update
```text
+------------------------------------------+
| [Avatar] John Doe                        |
| Mood: 7/10 | 2 pending tasks             |
|    [Chat] [Video] [Prep] [View] [⋮ Menu] |
|                              └─ Remove   |
+------------------------------------------+
```

---

## Technical Implementation

### Client Disconnect Handler
```typescript
const handleDisconnect = async () => {
  const { error } = await supabase
    .from('therapist_clients')
    .update({ status: 'disconnected' })
    .eq('id', connection.id);
  
  if (!error) {
    toast({ title: 'Disconnected from therapist' });
    setConnection(null);
  }
};
```

### Therapist Remove Client Handler
```typescript
const handleRemoveClient = async (clientUserId: string) => {
  const { error } = await supabase
    .from('therapist_clients')
    .update({ status: 'removed' })
    .eq('therapist_user_id', user.id)
    .eq('client_user_id', clientUserId);
  
  if (!error) {
    toast({ title: 'Client removed' });
    fetchData();
  }
};
```

---

## Files Summary

| File | Changes |
|------|---------|
| `src/pages/Profile.tsx` | Change 2 logout redirects from `/` to `/auth` |
| `src/components/settings/DangerZone.tsx` | Change 1 logout redirect from `/` to `/auth` |
| `src/components/client/TherapistChatWidget.tsx` | Add disconnect dropdown with confirmation |
| `src/components/therapist/ClientCard.tsx` | Add remove client dropdown |
| `src/components/therapist/ClientsTab.tsx` | Pass `onRemoveClient` to ClientCard |
| `src/pages/Therapist.tsx` | Add `handleRemoveClient` function |

---

## Expected Results

| Action | Before | After |
|--------|--------|-------|
| Sign out | Goes to landing page `/` | Goes to login page `/auth` |
| Client wants to leave therapist | No option available | Can disconnect via dropdown |
| Therapist wants to remove client | No option available | Can remove via dropdown |

