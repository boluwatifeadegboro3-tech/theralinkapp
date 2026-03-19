
## What the user wants

A **dual-audience landing page** where visitors self-identify as either a **Therapist** or a **Client**, and then see content tailored to their role. This is a common pattern on B2B2C platforms (like Calendly, Headspace for Work, etc.).

---

## Approach: Tab/Toggle switcher in the Hero, then audience-specific sections

The page will keep one scrollable layout but add a **prominent "I am a..." tab toggle** in the hero — two large pill buttons: **"I'm a Therapist"** and **"I'm a Client"**. Selecting one dynamically shows the relevant sections below.

This is better than two separate pages because:
- Users land on one URL, no routing complexity
- The shared sections (Trust & Safety, Social Proof, Founder, Footer) stay once
- The hero, problem/solution, benefits, and CTA sections swap based on selection
- Default state shows both CTAs (no tab selected) until the user picks one

---

## Page structure with toggling

```text
HEADER (unchanged)
│
HERO
  ├─ Headline: "Strengthen therapy between sessions"
  ├─ Subheadline (shared)
  └─ [I'm a Therapist] [I'm a Client]  ← TAB TOGGLE (React useState)
│
── IF "therapist" selected ──────────────────────
  THERAPIST PROBLEM SECTION
    "Between sessions, clients struggle without support"
    → 5 therapist-facing pain points

  THERAPIST SOLUTION
    "Built to extend your clinical reach"
    → 3 blocks: Insight tools / Engagement / Session prep

  HOW IT WORKS (therapist flow)
    Invite → Client engages → Review insights

  THERAPIST BENEFITS
    "Built to support your clinical work"
    → 5 bullet points

  THERAPIST CTA
    "Apply as a therapist" / "Start using Theralink"

── IF "client" selected ─────────────────────────
  CLIENT PROBLEM SECTION
    "Therapy once a week isn't always enough"
    → 5 client-facing pain points (feel alone, insights lost, etc.)

  CLIENT SOLUTION
    "Support designed around your therapy journey"
    → 3 blocks: Regulation tools / Track reflections / Arrive prepared

  HOW IT WORKS (client flow)
    Join via therapist → Use tools → Reflect & prepare

  CLIENT BENEFITS
    "Theralink supports you between sessions"
    → 5 client-focused bullet points

  CLIENT CTA
    "Get started" / "Find a therapist"

── ALWAYS SHOWN ─────────────────────────────────
  TRUST & SAFETY (unchanged)
  SOCIAL PROOF (unchanged)
  FOUNDER (unchanged)
  FOOTER (unchanged)
```

---

## Default state (no tab selected)

Show a neutral "split" version: the Hero shows both CTAs and a short neutral subheadline. The audience-specific sections are hidden until the user picks a tab. This keeps the page clean on first load and nudges users to self-identify.

---

## Files to change

**`src/pages/Landing.tsx`** — main changes
- Add `const [audience, setAudience] = useState<'therapist' | 'client' | null>(null)`
- Add the two-pill toggle in the hero section
- Conditionally render `TherapistSections` or `ClientSections` (inline components or JSX blocks) based on `audience`
- Therapist sections: current content reused and refined
- Client sections: new content written around client experience (emotional regulation tools, journalling, reflection, arriving prepared to sessions)
- Shared sections (Trust, Social Proof, Founder) always render below
- Hero headline stays the same; subheadline becomes neutral ("Theralink connects therapists and clients for better between-session support")

**`src/components/Footer.tsx`** — no changes needed

No database or routing changes needed.

---

## Copy for client sections

**Client problem:**
- Difficult emotions can hit between sessions, with no structured support
- Important realisations from therapy get forgotten
- It can be hard to stay motivated between appointments
- Sessions feel rushed catching up on the week
- Feeling disconnected from your therapeutic work

**Client solution blocks:**
- Emotional regulation tools — structured exercises to help manage difficult moments
- Reflection space — capture thoughts and feelings before they fade
- Session preparation — arrive with more clarity, get more from every session

**Client CTA:** "Get started with Theralink" → `/questionnaire`

---

## No database or backend changes needed
