export type SpiralV2Phase =
  | 'interrupt'
  | 'regulate'
  | 'dump'
  | 'time-horizon'
  | 'tag-exit'
  | 'ai-analysis'
  | 'exit';

export interface SpiralSessionData {
  startedAt: number;
  thoughtDump: string | null;
  sharedWithThera: boolean;
  selectedAction: string | null;
  triggerTags: string[];
  customTrigger: string | null;
  stateStabilised: boolean | null;
  loopedBack: boolean;
  durationSeconds: number;
}

export const TRIGGER_TAGS = [
  'Failure',
  'Rejection',
  'Control',
  'Uncertainty',
  'Shame',
  'Other',
] as const;

export type TriggerTag = typeof TRIGGER_TAGS[number];

export const NEXT_ACTIONS = [
  { id: 'walk', label: 'Walk', emoji: '🚶' },
  { id: 'water', label: 'Water', emoji: '💧' },
  { id: 'pause', label: 'Pause', emoji: '⏸️' },
  { id: 'message', label: 'Message Someone', emoji: '💬' },
] as const;
