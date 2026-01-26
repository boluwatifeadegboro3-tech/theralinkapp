

# Dashboard Visual Redesign Plan

## Target Design (Based on Reference Image)

Transform the current card-heavy dashboard into a **clean, visual design** with:
- **Arch-shaped illustration backgrounds** (rounded top, soft bottom)
- **Minimal color palette** with soft gradients
- **Large icons/illustrations** in curved containers
- **Bold, centered typography**
- **Soft shadows and ample white space**

---

## Current State Analysis

The current dashboard has:
- Traditional card-based grid layout with headers
- Standard shadcn/ui Card components
- Lucide icons at 20px (small)
- Dense information layout
- Primary color accents throughout

---

## Implementation Approach

### 1. Create Reusable Visual Components

**New Component: `IllustrationCard.tsx`**

A new card style matching the reference with:
- Large arch-shaped background container
- Centered illustration area with gradient background
- Bold title below the illustration
- Subtle description text
- Clean action button

```text
┌─────────────────────────────────────┐
│                                     │
│    ┌─────────────────────────┐      │
│    │   ╭─────────────────╮   │      │
│    │   │   🧠 ICON        │   │      │  ← Arch background with icon
│    │   ╰─────────────────╯   │      │
│    └─────────────────────────┘      │
│                                     │
│         Daily Check-in              │  ← Bold title
│     How are you feeling today?      │  ← Muted description
│                                     │
│         [ Check In Now ]            │  ← Action button
│                                     │
└─────────────────────────────────────┘
```

### 2. Redesign Core Dashboard Cards

| Current Card | New Design |
|--------------|------------|
| **DailyCheckInCard** | Large arch illustration with heart/brain icon, centered text |
| **GuidedTracksCard** | Book/learning illustration with progress visual |
| **PeerCirclesCard** | Community illustration with people icons |
| **TrendChart** | Keep chart but add visual header with graph illustration |
| **AISupportBanner** | Large chat bubble illustration in arch container |

### 3. Create Dashboard Illustrations

**New Component: `DashboardIllustration.tsx`**

SVG-based illustrations using Lucide icons combined creatively:

```typescript
type IllustrationType = 
  | 'check-in'     // Heart + Sparkles
  | 'tracks'       // BookOpen + Lightbulb  
  | 'circles'      // Users + MessageCircle
  | 'ai-support'   // Bot + Sparkles
  | 'trends'       // TrendingUp + ChartLine
  | 'achievements' // Trophy + Star
```

Each illustration has:
- Arch-shaped background (CSS: `rounded-t-full rounded-b-3xl`)
- Soft gradient fill (sage greens from theme)
- Centered icon composition (multiple Lucide icons arranged together)
- Optional subtle animation on hover

### 4. Layout Restructure

**New Dashboard Layout:**

```text
┌─────────────────────────────────────────────────────────────┐
│                    [Header / Greeting]                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │   Check-In   │  │   Tracks     │  │   Circles    │       │
│  │   [arch]     │  │   [arch]     │  │   [arch]     │       │
│  │   🧠❤️       │  │   📚💡       │  │   👥💬       │       │
│  │              │  │              │  │              │       │
│  │  How are you │  │  Continue    │  │  Join your   │       │
│  │   feeling?   │  │  learning    │  │    circle    │       │
│  │              │  │              │  │              │       │
│  │ [Check In]   │  │ [Continue]   │  │ [View]       │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
│                                                              │
│  ┌──────────────────────────────────────────────────┐       │
│  │                 AI Support                        │       │
│  │  [Large illustration]    Get personalized help    │       │
│  │                          [ Chat Now ]             │       │
│  └──────────────────────────────────────────────────┘       │
│                                                              │
│  ┌──────────────────────────────────────────────────┐       │
│  │                 7-Day Trends                      │       │
│  │  [Trend chart with improved header]               │       │
│  └──────────────────────────────────────────────────┘       │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Files to Create/Modify

| File | Action | Description |
|------|--------|-------------|
| `src/components/dashboard/IllustrationCard.tsx` | **Create** | New reusable visual card component |
| `src/components/dashboard/DashboardIllustration.tsx` | **Create** | SVG illustrations with arch backgrounds |
| `src/components/dashboard/DailyCheckInCard.tsx` | **Modify** | Redesign with illustration style |
| `src/components/dashboard/GuidedTracksCard.tsx` | **Modify** | Redesign with illustration style |
| `src/components/dashboard/PeerCirclesCard.tsx` | **Modify** | Redesign with illustration style |
| `src/components/dashboard/AISupportBanner.tsx` | **Modify** | Redesign as visual card with illustration |
| `src/components/dashboard/TrendChart.tsx` | **Modify** | Add visual header with illustration |
| `src/components/dashboard/DashboardMainGrid.tsx` | **Modify** | Update grid layout for new card sizes |
| `src/components/dashboard/index.ts` | **Modify** | Export new components |

---

## Technical Details

### IllustrationCard Component

```typescript
interface IllustrationCardProps {
  illustration: 'check-in' | 'tracks' | 'circles' | 'ai-support' | 'trends';
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  onClick?: () => void;
  variant?: 'primary' | 'success' | 'muted';
  completed?: boolean;
  children?: React.ReactNode;
}
```

### DashboardIllustration Component

```typescript
interface DashboardIllustrationProps {
  type: 'check-in' | 'tracks' | 'circles' | 'ai-support' | 'trends' | 'achievements';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// Arch background with gradient
<div className="relative mx-auto" style={{ width: size, height: size }}>
  {/* Arch background */}
  <div className={cn(
    "absolute inset-0 rounded-t-full rounded-b-3xl",
    "bg-gradient-to-b from-primary/10 to-primary/5",
    "border border-primary/10"
  )} />
  
  {/* Icon composition */}
  <div className="relative flex items-center justify-center h-full">
    {renderIcons(type)}
  </div>
</div>
```

### Redesigned DailyCheckInCard

```typescript
// Before: Standard card with small icon in header
// After: Visual card with centered illustration

<div className="flex flex-col items-center text-center p-6">
  <DashboardIllustration 
    type="check-in" 
    size="lg"
    className={todayCheckedIn ? 'opacity-60' : ''}
  />
  
  <h3 className="text-xl font-bold mt-4 mb-2">
    {t('checkIn.title')}
  </h3>
  
  <p className="text-sm text-muted-foreground mb-4">
    {todayCheckedIn ? t('status.checkedIn') : t('checkIn.description')}
  </p>
  
  <Link to="/check-in" className="w-full max-w-xs">
    <Button 
      variant={todayCheckedIn ? 'outline' : 'hero'} 
      className="w-full rounded-full"
    >
      {todayCheckedIn ? '✓ Complete' : t('checkIn.button')}
    </Button>
  </Link>
</div>
```

### Icon Compositions for Each Card Type

```text
check-in:   Heart (large, center) + Sparkles (small, corners)
tracks:     BookOpen (large) + Lightbulb (top-right accent)
circles:    3x User icons (arranged in triangle) + speech bubbles
ai-support: Bot/Sparkles (large) + message dots
trends:     TrendingUp + BarChart (stacked)
achievements: Trophy (center) + Stars (orbiting)
```

---

## Color Palette for Illustrations

Using the therapeutic sage theme:

| Element | Light Mode | Dark Mode |
|---------|------------|-----------|
| Arch Background | `from-primary/10 to-primary/5` | `from-primary/15 to-primary/8` |
| Icon Primary | `text-primary` | `text-primary` |
| Icon Secondary | `text-primary/60` | `text-primary/70` |
| Border | `border-primary/10` | `border-primary/20` |

---

## Mobile Considerations

- Cards stack vertically on mobile
- Illustrations scale down (size="md" on mobile, size="lg" on desktop)
- Touch targets remain 48px minimum
- Horizontal scroll for secondary features if needed

---

## Summary

This redesign transforms the dashboard from a dense, information-heavy layout into a **visual, friendly experience** that matches the onboarding reference. Key features:

1. **Arch-shaped illustration backgrounds** for all major action cards
2. **Centered, bold typography** for better visual hierarchy
3. **Soft gradients and shadows** for depth without harshness
4. **Consistent icon compositions** for each feature area
5. **Rounded action buttons** for a friendlier feel

The result will be a cohesive, calming dashboard that invites users to engage with their wellness journey.

