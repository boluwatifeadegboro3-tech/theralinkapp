/** What the person told us or showed us about steps they were given. */
export interface StepFeedback { helped: Set<string>; notHelped: Set<string>; doneByCat?: Map<string, number>; leftByCat?: Map<string, number> }

/** Learning from what they actually do: kinds of step they finish get a lift,
 * kinds they keep leaving untouched slowly fade. Bounded so one habit never
 * takes over the plan. Exported for tests. */
export function habitAdjustment(category: string, feedback: StepFeedback): number {
  const done = feedback.doneByCat?.get(category) ?? 0;
  const left = feedback.leftByCat?.get(category) ?? 0;
  return Math.min(done * 0.5, 2) - Math.min(left * 0.25, 1.5);
}

/** One plain sentence for the step writer about what they tend to do. */
export function habitSummary(feedback: StepFeedback): string {
  const top = (m?: Map<string, number>) => [...(m ?? new Map()).entries()].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => c.replace(/_/g, ' '));
  const done = top(feedback.doneByCat);
  const left = top(feedback.leftByCat).filter((c) => !done.includes(c));
  if (!done.length && !left.length) return '';
  return `What they actually do: ${done.length ? `they usually finish ${done.join(', ')} steps` : ''}${done.length && left.length ? '; ' : ''}${left.length ? `they often leave ${left.join(', ')} steps undone, so make those smaller and more concrete or offer something else` : ''}.`;
}
