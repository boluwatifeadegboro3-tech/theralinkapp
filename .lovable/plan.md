
## Two separate issues to address

### Issue 1 — Contact footer link opening in iframe

The screenshot shows `mail.google.com refused to connect`. This is expected sandbox iframe behaviour — `mailto:` links get intercepted by the browser and try to open the mail client or mail.google.com inside the iframe instead. **This is not a code bug.** It works correctly in the real published URL (`theralinkapp.lovable.app`) and for real users. Nothing needs to change here.

---

### Issue 2 — Should onboarding pages be updated?

Yes. The questionnaire is currently written for an **individual seeking personal mental health support** ("What brought you here today?", "Feeling anxious or tense", "Feeling low or emotionally heavy", etc.). This contradicts the new positioning of Theralink as a **therapist-facing clinical platform**.

The questionnaire is the first screen users see after clicking "Start using Theralink" from the landing page. If the landing page says "for therapists" but the questionnaire asks "are you feeling anxious or burnt out?", there is a positioning mismatch that will confuse therapists and reduce sign-up conversion.

**What needs to change:**

`src/config/questionnaireConfig.ts` — the content-only config file for all question text and options:

- **Q1 "What brought you here today?"** → Reframe to "What best describes you?" with therapist / client / both / exploring options
- **Q2 "What are you hoping Theralink helps you with?"** → Reframe to therapist goals: improve client engagement, session prep, emotional regulation support for clients, etc.
- **Q3 "How do you usually prefer support?"** → Remove or replace with "How do you work with clients?" (solo practice / group practice / clinic / etc.)
- **Q4 open text** → "Anything you'd like us to know before you start?" (neutral, works for both therapists and clients)

`src/components/onboarding/PreSignupQuestionnaire.tsx` — minor wording updates:
- The "Continue to Sign Up" button and final step copy stay the same
- Remove/adjust the crisis safety banner logic — it currently fires on "feeling out of control" which is for individual users, not therapists. The crisis signal options will be removed from the new therapist-focused question set, so the crisis banner naturally won't trigger

`GoalSelector.tsx` / `GOAL_OPTIONS` — the post-signup goal grid (Anxiety, Stress, Depression, etc.) is shown **after** sign-up as part of the in-app onboarding. This is used inside the authenticated dashboard onboarding, not the public funnel. Updating this is lower priority but should be noted — leave for a separate pass once the authenticated experience is reviewed.

---

## Files to change

**`src/config/questionnaireConfig.ts`**
- New Q1: "What best describes you?" — therapist / client in therapy / exploring Theralink / other
- New Q2: "What are you hoping Theralink helps with?" — therapist-focused goals
- New Q3: "How do you work?" — solo practice / clinic / exploring / N/A (I'm a client)
- Keep Q4 open text, just update placeholder
- Remove the individual crisis keywords list (no longer relevant for therapist-first flow) — keep the `SIGNUP_CRISIS_KEYWORDS` export as an empty array to avoid breaking imports

**`src/components/onboarding/PreSignupQuestionnaire.tsx`**  
- Update the header to say "Tell us about yourself" instead of just showing the logo
- The crisis banner logic will naturally become dormant since none of the new options carry `isCrisisSignal: true`
- Keep all the animation, step logic, and navigation intact — only the copy source changes

No database or routing changes needed. The questionnaire already saves to localStorage and routes to `/auth?mode=signup`.
