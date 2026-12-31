import type { Say } from '@/i18n/plain';

/** The server's reason. A refused request keeps it inside the unread reply, not in `data`. */
export async function inviteErrorCode(data: { error?: string } | null, error: unknown): Promise<string | undefined> {
  if (data?.error) return data.error;
  try {
    const body = await (error as { context?: { json?: () => Promise<{ error?: unknown }> } } | null)?.context?.json?.();
    return typeof body?.error === 'string' ? body.error : undefined;
  } catch {
    return undefined;
  }
}

/** What went wrong with inviting a therapist, in words that say what to do next. */
export function inviteErrorText(say: Say, code?: string): string {
  if (code === 'already_invited') return say('You have already invited this therapist. You can send it again below.');
  if (code === 'daily_invite_limit_reached') return say('You can invite up to three therapists a day. Please try again tomorrow.');
  if (code === 'email_not_confirmed') return say('Please confirm your own email address first, then try again.');
  if (code === 'agreement_required') return say('Cancel this invitation and sign a sharing agreement before sending a new one.');
  return say('The invitation could not be sent. Please try again.');
}
