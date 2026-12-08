import { supabase } from '@/integrations/supabase/client';

export interface ShareWithClientInput {
  clientIds: string[];
  type: string;
  itemId: string;
  title: string;
  instructions: string;
  dueDate: string;
  target?: string;
  resourceUrl?: string | null;
  /** Set for Toolkit exercises so the client's link opens the exact exercise. */
  suggestionType?: string | null;
}

/**
 * The one way a therapist shares anything with clients (exercise, read,
 * link or their own words). Each client is notified in the app by the
 * database and by email here; a reminder follows before the due date.
 */
export async function shareWithClients(therapistId: string, data: ShareWithClientInput): Promise<{ sent: number; failed: number }> {
  const results = await Promise.all(
    data.clientIds.map((clientId) =>
      supabase.from('therapist_assignments').insert({
        therapist_id: therapistId,
        client_id: clientId,
        assignment_type: data.type || 'custom',
        assignment_id: data.itemId || null,
        suggestion_type: data.suggestionType || null,
        suggestion_target: data.target || null,
        resource_url: data.resourceUrl || null,
        title: data.title.trim(),
        instructions: data.instructions.trim() || null,
        due_date: data.dueDate || null,
      }).select('id').single(),
    ),
  );
  const newIds = results.map((r) => r.data?.id).filter((id): id is string => !!id);
  if (newIds.length > 0) {
    supabase.functions
      .invoke('notify-client-assignment', { body: { assignmentIds: newIds } })
      .catch((err) => console.error('assignment notification failed', err));
  }
  return { sent: newIds.length, failed: results.filter((r) => r.error).length };
}
