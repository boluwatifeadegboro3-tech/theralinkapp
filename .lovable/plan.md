
## Revert Landing Page to Centered Layout

The previous change added `md:text-left` and `md:justify-start` classes throughout `Landing.tsx`. These need to be removed so the page is fully centered on all screen sizes, matching the original design.

### File: `src/pages/Landing.tsx`

All `md:text-left` and `md:justify-start` instances need reverting:

| Location | Current | Revert to |
|---|---|---|
| Hero container (line 295) | `text-center md:text-left` | `text-center` |
| Hero subheadline (line 302) | `max-w-xl md:mx-0 mx-auto` | `max-w-xl mx-auto` |
| "Who are you?" label (line 312) | `mb-3 md:text-left` | `mb-3` |
| CTA button groups ×3 (lines 318, 328, 338) | `md:justify-start justify-center` | `justify-center` |
| ProblemSection heading (line 155) | `text-center md:text-left` | `text-center` |
| ProblemSection subtitle (line 156) | `text-center md:text-left` | `text-center` |
| ProblemSection closing (line 165) | `text-center md:text-left` | `text-center` |
| SolutionSection heading (line 178) | `text-center md:text-left` | `text-center` |
| HowItWorksSection heading (line 202) | `text-center md:text-left` | `text-center` |
| BenefitsSection heading (line 227) | `text-center md:text-left` | `text-center` |
| BenefitsSection subtitle (line 228) | `text-center md:text-left` | `text-center` |
| BenefitsSection list (line 229) | `max-w-md md:mx-0 mx-auto` | `max-w-md mx-auto` |
| Therapist CTA container (line 376) | `text-center md:text-left` | `text-center` |
| Therapist CTA buttons (line 383) | `md:justify-start justify-center` | `justify-center` |
| Client CTA container (line 421) | `text-center md:text-left` | `text-center` |
| Client CTA buttons (line 428) | `md:justify-start justify-center` | `justify-center` |
| Trust section container (line 441) | `text-center md:text-left` | `text-center` |
| Trust section list (line 445) | `max-w-md md:mx-0 mx-auto` | `max-w-md mx-auto` |
| Social proof heading (line 459) | `text-center md:text-left` | `text-center` |
| Default CTA container (line 476) | `text-center md:text-left` | `text-center` |
| Default CTA buttons (line 483) | `md:justify-start justify-center` | `justify-center` |

Also revert `max-w-4xl` back to `max-w-2xl` / `max-w-3xl` where appropriate (ProblemSection, SolutionSection, HowItWorksSection, BenefitsSection were all widened from their original values).

Single file change: `src/pages/Landing.tsx`
