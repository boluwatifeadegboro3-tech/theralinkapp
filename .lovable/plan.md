
## Three targeted changes

### 1. Footer — Center the THERALINK brand

In `src/components/Footer.tsx`, the brand div is left-aligned in a `flex-row` layout on desktop. The uploaded image shows logo + THERALINK centered with the reassurances below and links below that — a stacked centered layout.

**Change:** Switch from the current `flex-row justify-between` layout to a `flex-col items-center` centered layout:
```
THERALINK (logo + name, centered)
Private & secure | Cancel anytime | No judgment | No pressure
For Therapists | Get Help | Privacy | Terms | Contact | © 2026
```

### 2. Dashboard greeting — personalised with full name fallback

Currently: `{getGreeting()}{profile.nickname ? `, ${profile.nickname}` : ''}`

If `nickname` is null, there's no name shown. Add fallback to `profile.full_name`:
```tsx
const displayName = profile.nickname || profile.full_name?.split(' ')[0] || null;
// → "Good morning, Sam" instead of just "Good morning"
```

### 3. Replace "YOUR PROGRESS" section with Daily Motivation + Chat with Thera

Remove the entire progress stats section (the 3 stat cards + 7-day dots + Full report button). Keep the "Full report" accessible via `/progress`. Replace it with two prominent cards:

**Card 1 — Daily motivation**
- A short, rotating therapy-toned motivational sentence (different from Today's Focus — more affirmational, less task-based)
- Small label: "Today's motivation"
- Example: "Every check-in is evidence that you're choosing yourself."
- Rotates daily (same `dayOfYear % prompts.length` technique)
- Style: warm card with a subtle gradient background, no button needed

**Card 2 — Chat with Thera**
- Label: "Chat with Thera"
- Sub: "Available 24/7 — no judgment, just support"
- Button: "Start conversation" → routes to `/support-chat`
- Style: card with primary color accent, MessageCircle icon

**Layout:** Stack these vertically (full-width cards) between the hero arch and the "Between-session support" tiles section. Label the section heading "Your support" or remove the section header entirely for a cleaner look.

### Files changed
| File | Change |
|------|--------|
| `src/components/Footer.tsx` | Centered stacked layout |
| `src/pages/Dashboard.tsx` | Greeting name fallback + replace progress section with motivation + Thera cards |
