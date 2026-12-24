import { toolEntryIsMoment } from '@/lib/toolRoutes';

/** One row from get_client_shared_entries_for_therapist. */
export interface SharedEntryRow {
  id: string;
  kind: 'check_in' | 'tool' | 'capture';
  tool_type: string | null;
  feeling_tags: string[] | null;
  reflection_text: string | null;
  entry_data: unknown;
  created_at: string;
  before_connection: boolean;
}

export type SharedEntryGroup = 'checkins' | 'writing' | 'practices';

export function sharedEntryGroup(row: Pick<SharedEntryRow, 'kind' | 'tool_type'>): SharedEntryGroup {
  // Journal entries and Moments are stored as check-ins; tool_type tells them apart.
  if (row.kind === 'check_in') return row.tool_type === 'journal' || row.tool_type === 'moment' ? 'writing' : 'checkins';
  if (row.kind === 'capture' || toolEntryIsMoment(row.tool_type)) return 'writing';
  return 'practices';
}

