/** Deterministic first-step ideas for the Worry Tree when someone is stuck. */
const RULES: { test: RegExp; ideas: string[] }[] = [
  { test: /exam|test|study|assignment|essay|deadline|coursework/i, ideas: ['Write down the one topic or task due first.', 'Set a 25-minute timer and work only on that.', 'Message a classmate or tutor one specific question.'] },
  { test: /work|job|boss|manager|meeting|interview|career/i, ideas: ['Write the single thing you need from work this week.', 'Draft (not send) a short message to the person involved.', 'Block 20 minutes tomorrow to prepare.'] },
  { test: /money|rent|bill|debt|pay|afford|bank/i, ideas: ['List the exact amount and the date it is due.', 'Check one account balance — just look.', 'Find the contact number for whoever you owe, to ask about options.'] },
  { test: /health|doctor|pain|ill|sick|symptom/i, ideas: ['Write down the symptom and when it started.', 'Book or look up how to book an appointment.', 'Ask someone you trust to come with you or check in after.'] },
  { test: /friend|partner|family|mum|dad|relationship|argument|fight/i, ideas: ['Write what you want them to understand, in one sentence.', 'Choose a calm time to talk, not right now.', 'Start with "I felt…" rather than "You always…".'] },
];
const DEFAULT = ['Shrink it: what is the smallest piece you could do in 5 minutes?', 'Write down one question you need answered, and who could answer it.', 'Pick a time today or tomorrow when you will take that first step.'];

export const isStuckAnswer = (text: string) => /^\s*(i\s*)?(don'?t|dont|do not)\s*know\.?\s*$|^\s*(idk|not sure|no idea|nothing)\.?\s*$/i.test(text);

export function worryTreeIdeas(worry: string): string[] {
  return RULES.find((r) => r.test.test(worry))?.ideas ?? DEFAULT;
}
