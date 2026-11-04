import type { TFunction } from 'i18next';

export type HistoryEntryKind = 'check_in' | 'journal' | 'reflection' | 'evening_ritual' | 'moment';

export interface HistoryEntryIdentity {
  entry_type?: string | null;
  mode?: string | null;
  feeling_tags?: string[] | null;
}

export function historyEntryKind(entry: HistoryEntryIdentity): HistoryEntryKind {
  if (entry.entry_type === 'moment') return 'moment';
  if (entry.entry_type === 'journal') return 'journal';
  const mode = (entry.mode ?? '').toLowerCase();
  if (mode === 'evening' || mode === 'evening_ritual' || entry.feeling_tags?.includes('evening_ritual')) {
    return 'evening_ritual';
  }
  if (mode === 'reflection' || mode === 'tool_reflection' || mode === 'reflect') return 'reflection';
  return 'check_in';
}

export function historyKindLabel(t: TFunction, kind: HistoryEntryKind): string {
  const key = kind === 'evening_ritual' ? 'eveningRitual' : kind === 'check_in' ? 'checkIn' : kind;
  return t(`dashboard:progressStory.historyKind.${key}`);
}

