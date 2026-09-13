export type HistoryEntryKind = 'check_in' | 'journal' | 'reflection' | 'evening_ritual';

export interface HistoryEntryIdentity {
  entry_type?: string | null;
  mode?: string | null;
  feeling_tags?: string[] | null;
}

export function historyEntryKind(entry: HistoryEntryIdentity): HistoryEntryKind {
  if (entry.entry_type === 'journal') return 'journal';
  const mode = (entry.mode ?? '').toLowerCase();
  if (mode === 'evening' || mode === 'evening_ritual' || entry.feeling_tags?.includes('evening_ritual')) {
    return 'evening_ritual';
  }
  if (mode === 'reflection' || mode === 'tool_reflection' || mode === 'reflect') return 'reflection';
  return 'check_in';
}

export const HISTORY_KIND_LABEL: Record<HistoryEntryKind, string> = {
  check_in: 'Check-in',
  journal: 'Journal',
  reflection: 'Reflection',
  evening_ritual: 'Evening ritual',
};