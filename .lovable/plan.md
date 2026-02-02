
# Plan: Restore Sticky Footer with Hide-on-Scroll & Fix Dropdown Visibility

## Issues Identified

1. **Mobile Footer**: Currently scrolls with page - needs to be sticky but hide while scrolling
2. **Dropdowns**: May have visibility issues due to text color or z-index conflicts

---

## 1. Restore Sticky Mobile Footer with Hide-on-Scroll

**File:** `src/components/MobileBottomNav.tsx`

Create a new hook or add scroll logic to:
- Restore `fixed bottom-0` positioning
- Track scroll direction
- Hide nav when scrolling down
- Show nav when scrolling up or at bottom of page

**Implementation:**
```typescript
// Add useState and useEffect for scroll tracking
const [isVisible, setIsVisible] = useState(true);
const [lastScrollY, setLastScrollY] = useState(0);

useEffect(() => {
  const handleScroll = () => {
    const currentScrollY = window.scrollY;
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    
    // Always show at bottom of page
    if (currentScrollY >= maxScroll - 10) {
      setIsVisible(true);
    } 
    // Hide when scrolling down, show when scrolling up
    else if (currentScrollY > lastScrollY && currentScrollY > 50) {
      setIsVisible(false);
    } else {
      setIsVisible(true);
    }
    setLastScrollY(currentScrollY);
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  return () => window.removeEventListener('scroll', handleScroll);
}, [lastScrollY]);

// Update nav className
className={`fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-t border-border safe-area-pb transition-transform duration-300 ${
  isVisible ? 'translate-y-0' : 'translate-y-full'
}`}
```

---

## 2. Fix Dropdown Visibility

**File:** `src/components/dashboard/DashboardHeader.tsx`

The dropdowns are inside `hidden md:flex` which hides them on mobile (correct behavior). On desktop, the issue may be:
- Text color too light (`text-muted-foreground`)
- Need higher contrast or background for trigger

**Changes:**
- Add `bg-card/80` or border to dropdown triggers for better visibility
- Ensure proper z-index stacking (`z-50` on dropdown content)

```typescript
// Update trigger styling for better visibility
<DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary transition-colors focus:outline-none px-3 py-2 rounded-md hover:bg-accent">
```

---

## Files to Modify

| File | Changes |
|------|---------|
| `src/components/MobileBottomNav.tsx` | Restore fixed positioning + hide-on-scroll logic |
| `src/components/dashboard/DashboardHeader.tsx` | Improve dropdown trigger visibility |

---

## Technical Details

### MobileBottomNav Scroll Behavior

The footer will:
1. Stay fixed at the bottom (restored)
2. Hide with smooth slide-down animation when scrolling down
3. Reappear when scrolling up
4. Always show when reaching the bottom of the page (no more content to scroll)

### Dropdown Trigger Improvements

Change text color from `text-muted-foreground` to `text-foreground` for better visibility, and add hover background for better UX feedback.

---

## Result After Implementation

**Mobile Footer:** Sticky at bottom, hides while scrolling, reappears at page end

**Dropdowns:** More visible with stronger text color and hover states
