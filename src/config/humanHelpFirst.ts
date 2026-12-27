/**
 * Reads where someone may need a person now. They show the way to human help
 * straight after the summary and at the end, instead of a chat with Thera.
 */
export const HUMAN_HELP_FIRST: ReadonlySet<string> = new Set([
  'suicidal-thoughts', 'making-a-safety-plan', 'after-a-suicide-attempt', 'what-happens-in-a-crisis', 'self-harm',
  'thoughts-of-harming-others', 'being-exploited', 'self-neglect', 'wellbeing-professional-help',
  'wellbeing-boundaries-unsafe-reactions-and-protective-limits',
  'wellbeing-parenting-caregiving-new-parent-anxiety-and-emotional-changes',
]);
