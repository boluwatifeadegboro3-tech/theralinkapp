/**
 * Reads where someone may need a person now. They show the way to human help
 * straight after the summary and at the end, instead of a chat with Thera.
 */
export const HUMAN_HELP_FIRST: ReadonlySet<string> = new Set([
  'suicidal-thoughts', 'making-a-safety-plan', 'after-a-suicide-attempt', 'what-happens-in-a-crisis', 'self-harm',
  'thoughts-of-harming-others', 'being-exploited', 'self-neglect', 'domestic-abuse-coercive-control', 'healthy-vs-unhealthy-relationships', 'wellbeing-professional-help',
  'wellbeing-low-mood-hopelessness-and-feeling-like-a-burden',
  'wellbeing-professional-help-bipolar-psychosis-and-medication-questions',
  'wellbeing-professional-help-self-harm-suicidal-thoughts-and-immediate-safety',
  'wellbeing-boundaries-unsafe-reactions-and-protective-limits',
  'wellbeing-parenting-caregiving-new-parent-anxiety-and-emotional-changes',
]);
