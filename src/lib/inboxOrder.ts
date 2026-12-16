/**
 * Therapist inbox order. A conversation is "waiting on you" when the client
 * wrote last; the client who has waited longest comes first. Worked out from
 * message times alone (no AI), newest-first rows as the inbox loads them.
 */
export interface InboxRow { therapist_client_id: string; content: string; created_at: string; sender_id: string }

export interface Waiting {
  /** When the first unanswered client message was sent. */
  since: string;
  /** One of the unanswered messages asks something. */
  question: boolean;
}

export function waitingByConversation(rows: InboxRow[], therapistId: string): Record<string, Waiting> {
  const out: Record<string, Waiting> = {};
  const settled = new Set<string>();
  for (const row of rows) {
    const id = row.therapist_client_id;
    if (settled.has(id)) continue;
    if (row.sender_id === therapistId) { settled.add(id); continue; }
    const prev = out[id];
    out[id] = { since: row.created_at, question: (prev?.question ?? false) || row.content.includes('?') };
  }
  return out;
}

/** "20m", "5h", "3d": how long someone has waited. */
export function waitedFor(since: string, now = Date.now()): string {
  const mins = Math.max(1, Math.floor((now - new Date(since).getTime()) / 60_000));
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 48) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}
