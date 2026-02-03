
# Plan: Brand Spiral Chat as "Thera"

## Current Issue

The spiral chat is fully functional but the header shows "Support Chat" instead of "Thera" - making it unclear that users are talking to the AI companion.

## Simple Fix

**File:** `src/components/emergency/spiral/InlineSpiralChat.tsx`

### Change

Update line 92 from:
```tsx
<span className="font-medium">Support Chat</span>
```

To:
```tsx
<span className="font-medium">Thera</span>
```

Also optionally update the initial greeting to feel more personal:
```tsx
// Line 18 - current:
{ role: 'assistant', content: "I'm here. Take your time. What's on your mind?" }

// Updated:
{ role: 'assistant', content: "Hey, I'm Thera. I'm here with you. Take your time - what's on your mind?" }
```

---

## Result

- Header will clearly show "Thera" so users know they're talking to the AI
- Initial greeting introduces Thera by name
- The rest of the AI chat (using the enhanced spiral-chat edge function) remains unchanged

This is a quick branding update - the AI functionality is already working with all the intelligent context we just added.
