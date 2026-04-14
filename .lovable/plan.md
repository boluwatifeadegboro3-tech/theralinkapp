

# Mood-Responsive Dashboard Content

## What's already in place
- `getNextStep()` branches on mood/stress (lines 222-236)
- `emphasizeRegulate` highlights the regulation tile when mood is low (lines 241-243)

## What to add

### 1. Mood-aware hero gradient
Shift the hero background tone based on latest check-in:
- **Low mood (≤4) or high stress (≥7)**: Softer, calming gradient (blue-tinted)
- **Good mood (≥7, stress ≤3)**: Warm, growth-oriented gradient (green-tinted)
- **Default/no check-in**: Current neutral gradient

### 2. Mood-aware greeting subtitle
Replace the generic subtitle with mood-responsive text:
- Low mood: "It's okay to take things slowly today."
- High stress: "Let's start with something calming."
- Good mood: "Great energy today — let's build on it."
- Neutral: Keep existing streak-based subtitles

### 3. Mood-aware daily motivation filtering
Filter the motivation quotes by mood tier:
- Low mood → compassionate, gentle quotes
- Good mood → growth-oriented, momentum quotes
- Default → general quotes (current behavior)

### 4. Mood-aware support tile reordering
Dynamically reorder support tiles based on state:
- **Low mood/high stress**: "Regulate emotions" first, "Crisis support" second
- **Good mood**: "Journal" first, "Therapeutic Tools" second
- **Default**: Current order

### 5. Mood-aware focus prompt icon
Change the next-step card icon based on mood tier:
- Low mood: 🫂 (comfort)
- High stress: 🌊 (calm)
- Good mood: 🌱 (growth)
- Default: 💡 (current)

## Technical details

**File modified:** `src/pages/Dashboard.tsx` only

All changes use the existing `lastMood` and `lastStress` variables (lines 212-213). No new queries or components needed.

### Mood tier helper
```typescript
type MoodTier = 'low' | 'stressed' | 'good' | 'neutral';
const moodTier: MoodTier = 
  (lastMood !== null && lastMood <= 4) ? 'low' :
  (lastStress !== null && lastStress >= 7) ? 'stressed' :
  (lastMood !== null && lastMood >= 7 && (lastStress === null || lastStress <= 3)) ? 'good' :
  'neutral';
```

This single variable drives all five changes above — clean, centralized logic.

