

# Rebrand Email to Theralink and Enhance AI Tone Intelligence

## 1. Re-engagement Email Updates

**File: `supabase/functions/send-reengagement-email/index.ts`**

Changes:
- **Sender**: Change `from` to `"Theralink <info@theralinkapp.me>"`
- **Subject**: Change from "Hey {name} -- Thera is here when you're ready" to "Hey {name} -- Theralink is here when you're ready" (remove yellow heart emoji from subject)
- **Logo**: Replace the yellow heart emoji at the top with the actual Theralink logo image (hosted at `https://theralinkapp.lovable.app/theralink-logo.png` or the public assets URL)
- **Body text**: Replace all "Thera" references with "Theralink"
- **Footer heart emoji**: Replace yellow heart with the Theralink logo or remove it

## 2. Enhance AI Tone Analysis (Stop Over-Asking Questions)

**File: `supabase/functions/support-chat/index.ts`**

Add explicit tone-analysis instructions to the system prompt so Thera reads the user's emotional tone and responds accordingly, rather than defaulting to questions:

Add to the system prompt (after the Adaptive Conversation Intelligence section):

```text
## Tone-First Response Strategy

**CRITICAL: Before replying, always analyze the user's tone first. Your response must match their emotional state.**

Tone signals and how to respond:

- **Frustrated/Angry tone** (short sentences, exclamation marks, blunt words)
  -> Validate the frustration first. Don't ask questions. Say: "That's really frustrating" or "I get why you're upset."

- **Sad/Heavy tone** (slow language, "I don't know", heaviness)
  -> Sit with them. Don't try to fix. Say: "I'm here" or "That sounds really heavy."

- **Anxious/Spiraling tone** (run-on sentences, catastrophizing, "what if")
  -> Ground them. Offer one anchoring thought. Don't add more questions to their spiral.

- **Neutral/Curious tone** (asking questions, exploring ideas)
  -> Engage conversationally. Share thoughts. This is when gentle questions are welcome.

- **Relieved/Positive tone** (lighter language, sharing good news)
  -> Celebrate with them genuinely. Don't pivot to problems.

**Rule: Only ask a question if the tone is neutral/curious OR if you genuinely cannot understand what they need. Never stack multiple questions. Never default to asking -- default to responding with empathy and substance.**
```

## Technical Details

### Files Modified
- `supabase/functions/send-reengagement-email/index.ts` -- Rebrand email from Thera to Theralink, change sender to `info@theralinkapp.me`, replace emoji with logo
- `supabase/functions/support-chat/index.ts` -- Add tone-analysis instructions to AI system prompt to reduce question-asking and increase empathetic, tone-matched responses
