
## Plan: Add "For Therapists" Slide to Landing Page

### What the current page has
- 8 slides (index 0–7), `totalSlides = 8`
- Slide 0: Hero with a small therapist "Apply to join" banner
- Slide 7: Closing CTA with a subtle therapist button at the bottom
- `slideNames` array drives the nav dot labels

### What to add
Insert a new **slide 7 — "For Therapists"** between the current slide 6 ("Who It's For") and slide 7 ("A Moment of Honesty" / closing CTA), pushing the closing CTA to slide 8.

**Total slides: 9**

---

### New "For Therapists" slide content (case 7)

```
For Therapists

Spend less time reconstructing the week.
Spend more time doing therapy.

[6 benefit bullets with icons]
• See what clients struggle with between sessions
• Assign therapeutic exercises directly
• AI-powered session preparation summaries
• Monitor client engagement with skills
• Keep clients connected to the work
• Group moderation tools built in

[credibility line]
Designed with therapist workflows and clinical safety in mind.

[CTA]
Early therapist access — free for those helping shape the platform.
[Join as a therapist →] button → /become-therapist
```

---

### Code changes — `src/pages/Landing.tsx` only

| # | Change |
|---|---|
| 1 | `totalSlides = 8` → `9` |
| 2 | Add `'For Therapists'` to `slideNames` array at index 7 (before `'Get Started'`) |
| 3 | Add `case 7:` therapist slide in `renderSlide` switch |
| 4 | Shift old `case 7:` (closing CTA) to `case 8:` |
| 5 | Update `currentSlide === totalSlides - 1` check in nav — already uses `totalSlides - 1` so it's automatic |

### New icons needed
`Stethoscope` from lucide-react — already in the icon set. Will use `HeartHandshake`, `Brain`, `BookOpen`, `Shield`, `Zap`, `Users` which are all already imported.

### Visual design
- Dark teal/primary background panel (using `bg-primary/5 border border-primary/20 rounded-2xl`) matching the rest of the slide style
- Staggered `m.div` animation on the bullet items (same as other slides)
- Prominent `Button variant="hero"` for the CTA → `/become-therapist`
- Small italic credibility line in muted text below the bullets
- Badge-style "Early Access" pill above the headline
