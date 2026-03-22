
## 3 Changes — Left-align Landing on PC, Fix "Competitive Rates" copy, Update Privacy Policy & Terms dates

### What the user wants
1. **Landing page — left-aligned layout on PC** (not centred). Currently all sections use `mx-auto text-center`. On desktop (md+) content should sit left-aligned within a max-width container, like the image reference shows (icon top-centre only in cards, main hero text left).
2. **"Competitive Rates" copy** — change description from "Set your own rates and keep a larger share of your earnings." → **"Set your own rates and keep all your earnings."** in `BecomeTherapist.tsx`.
3. **Privacy Policy & Terms dates** — update both to reflect March 2026 (current date).

---

### Change 1 — Landing page: left-aligned on md+ screens

**File:** `src/pages/Landing.tsx`

The hero section currently uses `max-w-2xl mx-auto text-center`. On desktop, shift to left-aligned within a wider container:

**Hero** (line 295–296):
```tsx
// Before
<div className="max-w-2xl mx-auto text-center">

// After  
<div className="max-w-4xl mx-auto md:text-left text-center">
```

The `AudienceToggle` uses `mx-auto` — on desktop keep it left:
```tsx
// Before: w-fit mx-auto
// After: w-fit md:mx-0 mx-auto
```

CTA button groups — on desktop stack left:
```tsx
// Before: items-center justify-center
// After: items-center md:justify-start justify-center
```

**Subcomponents** (ProblemSection, SolutionSection, HowItWorksSection, BenefitsSection, TrustSection, SocialProof, DefaultCTA, FounderSection):

| Sub-component | Change |
|---|---|
| `ProblemSection` | `max-w-2xl mx-auto` → `max-w-4xl mx-auto`, `text-center` → `md:text-left text-center`, `mx-auto` on `<ul>` → `md:mx-0` |
| `SolutionSection` | `max-w-3xl mx-auto`, heading `text-center` → `md:text-left text-center` |
| `HowItWorksSection` | `max-w-2xl mx-auto`, heading → `md:text-left text-center` |
| `BenefitsSection` | heading + subtitle → `md:text-left text-center`, `max-w-md mx-auto` on list → `md:mx-0` |
| Trust section (inline) | heading `text-center` → `md:text-left text-center`, list `max-w-md mx-auto` → `md:mx-0` |
| Social proof section | heading `text-center` → `md:text-left text-center` |
| CTA sections | heading + text `text-center` → `md:text-left text-center`, buttons `justify-center` → `md:justify-start justify-center` |
| Founder section | already left-aligned ✅ — no change needed |

The `"Who are you?"` label above the toggle: `text-sm text-muted-foreground mb-3` → add `md:text-left` 

---

### Change 2 — Fix "Competitive Rates" description

**File:** `src/pages/BecomeTherapist.tsx` line 57

```tsx
// Before
{ icon: DollarSign, title: 'Competitive Rates', description: 'Set your own rates and keep a larger share of your earnings.' },

// After
{ icon: DollarSign, title: 'Competitive Rates', description: 'Set your own rates and keep all your earnings.' },
```

---

### Change 3 — Update Privacy Policy & Terms to March 2026

**File:** `src/pages/PrivacyPolicy.tsx` lines 8–9
```tsx
const EFFECTIVE_DATE = 'March 22, 2026';
const LAST_UPDATED = 'March 22, 2026';
```

**File:** `src/pages/Terms.tsx` line 96 (the "Last updated:" paragraph in the title block)
```tsx
// Before
Last updated: March 2026 · Effective immediately upon account creation.

// After — already says March 2026 ✅ — just verify it says "22 March 2026" for precision
Last updated: 22 March 2026 · Effective immediately upon account creation.
```

Also in Terms section 3 (Data Protection), the Privacy Policy URL is `theralinkapp.me/privacy-policy` — update to `theralinkapp.lovable.app/privacy-policy` to match the live URL.

---

### Files changed

| File | Change |
|---|---|
| `src/pages/Landing.tsx` | Hero + all sub-components left-aligned on md+ screens |
| `src/pages/BecomeTherapist.tsx` | "Competitive Rates" description copy fix |
| `src/pages/PrivacyPolicy.tsx` | Update effective + last updated dates to March 22, 2026 |
| `src/pages/Terms.tsx` | Update date to 22 March 2026; fix privacy policy URL |
