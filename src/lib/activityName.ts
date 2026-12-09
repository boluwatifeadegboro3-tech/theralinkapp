/**
 * Completed activities are saved under short names ("Overthinking" for the
 * Overthinking Moment). On their own those read as if the feeling itself
 * helped, so anything that tells a person what helped them names the
 * activity through this one rule. Mirrored in
 * supabase/functions/_shared/activity-name.ts for the AI summaries.
 */
export function activityName(title: string | null | undefined, source?: string | null): string {
  const name = (title ?? '').trim();
  if (!name) return 'An activity';
  switch (source) {
    case 'moment':
      return /moment$/i.test(name) ? `The ${name}` : `The ${name} Moment`;
    case 'skill':
      return /practice$/i.test(name) ? name : `${name} practice`;
    case 'track_module':
      return `The "${name}" lesson`;
    default:
      return `"${name}"`;
  }
}
