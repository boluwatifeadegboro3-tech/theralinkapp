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
  if (row.kind === 'check_in') return 'checkins';
  if (row.kind === 'capture' || toolEntryIsMoment(row.tool_type)) return 'writing';
  return 'practices';
}

