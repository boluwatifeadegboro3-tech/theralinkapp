export type SpiralV2Phase =
  | 'interrupt'
  | 'regulate'
  | 'dump'
  | 'time-horizon'
  | 'tag-exit';

export interface SpiralSessionData {
  startedAt: number;
  thoughtDump: string | null;
  selectedAction: string | null;
  triggerTags: string[];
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
