/** The one address of a client's page in the therapist's console. */
export function clientPagePath(clientUserId: string, part?: 'brief' | 'shared' | 'clinical' | 'plan'): string {
  const query = new URLSearchParams({ tab: 'workspace', client: clientUserId });
  if (part) query.set('wtab', part);
  return `/therapist?${query}`;
}
