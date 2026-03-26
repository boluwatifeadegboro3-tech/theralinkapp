
## Three Fixes

### 1. Therapist Signup — Customisable Specialties

**Problem**: Specialties are a fixed grid of 18 chips. Therapists cannot add their own.

**Fix in `src/pages/TherapistSignup.tsx`** — Sub-step 3 (Education & Specialties):
- Keep the existing chip grid as predefined suggestions
- Add an "Add custom specialty" input below the grid: a text input + "Add" button
- Custom entries are stored alongside selected SPECIALTIES in the `selectedSpecialties` state array
- Custom chips render in the same grid style with a small × to remove them
- No schema change needed — `specialties` is already a `string[]` field

### 2. AppTour — Don't Show Again After First Dismissal

**Problem**: The AppTour fires automatically after 1.2s for any user who hasn't seen it in 30 days. The GettingStartedChecklist also shows a "Welcome to Theralink / Explore Features" modal. Together they produce two consecutive welcome modals.

**Root cause in `src/components/onboarding/AppTour.tsx`**:
The `useEffect` fires the tour whenever `TOUR_KEY` is absent or older than 30 days — regardless of whether the user actively requested the tour. `TOUR_PENDING_KEY` is set by GettingStartedChecklist when "Explore Features" is clicked, but AppTour ignores it.

**Fix**: Change the AppTour trigger to **only** fire when `TOUR_PENDING_KEY === 'true'`. Remove the automatic 30-day re-fire logic entirely. The tour will only play when explicitly requested.

```ts
// Before (auto-fires)
useEffect(() => {
  const completedAt = localStorage.getItem(TOUR_KEY);
  if (completedAt) {
    const daysSince = (Date.now() - Number(completedAt)) / (1000 * 60 * 60 * 24);
    if (daysSince < 30) return;
  }
  const timer = setTimeout(() => setVisible(true), 1200);
  ...
}, []);

// After (only fires on explicit request)
useEffect(() => {
  if (localStorage.getItem(TOUR_PENDING_KEY) !== 'true') return;
  const timer = setTimeout(() => setVisible(true), 800);
  return () => clearTimeout(timer);
}, []);
```

### 3. Terms of Service — Professional Redesign + Correct Emails

**Problem**: 
- Layout uses `whitespace-pre-line` plain text blocks — not formatted; looks like a draft document
- Email addresses (`legal@theralinkapp.com`, `privacy@theralinkapp.com`) use `.com` domain, but the official domain is `info@theralinkapp.me`
- Bullet points are plain `•` characters inline in paragraph text

**Fix in `src/pages/Terms.tsx`**:

- Replace `.com` emails with `.me` equivalents:
  - `legal@theralinkapp.me`
  - `privacy@theralinkapp.me`
- Reformat section content: convert `•` bullet lists into proper `<ul>/<li>` elements with styled list items (left border accent, indented)
- Add a subtle table-of-contents navigation block at the top of the page (anchor links to each section heading)
- Add a last-updated badge and effective date in a cleaner metadata row
- Replace the plain `<p className="whitespace-pre-line">` block with structured sub-components: intro paragraph + bullet list (separately rendered)
- Widen max-width slightly to `max-w-4xl` for better readability on desktop
- Section cards: add a thin left border accent in `border-primary/30` for a legal document feel
- Add a "7. Governing Law" section: "These Terms are governed by the laws of England and Wales. Any disputes shall be subject to the exclusive jurisdiction of the courts of England and Wales."

### Files Changed

| File | Change |
|---|---|
| `src/pages/TherapistSignup.tsx` | Add custom specialty input + "Add" button below the specialty chip grid |
| `src/components/onboarding/AppTour.tsx` | Only show when `TOUR_PENDING_KEY` is set; remove 30-day auto-refire |
| `src/pages/Terms.tsx` | Structured bullet rendering, correct `.me` emails, ToC, governing law section |
