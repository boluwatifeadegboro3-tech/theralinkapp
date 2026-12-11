import type { LucideIcon } from 'lucide-react';
import { Briefcase, CloudRain, Feather, Flame, Footprints, GlassWater, HeartCrack, LifeBuoy, MessageCircle, Pause, PenLine, Repeat, Stethoscope, UserRound, Wallet, Wind } from 'lucide-react';
export type SpiralV2Phase =
  | 'interrupt'
  | 'situational'
  | 'protocol'
  | 'regulate'
  | 'dump'
  | 'crisis'
  | 'time-horizon'
  | 'tag-exit'
  | 'ai-analysis'
  | 'custom-ai'
  | 'reflection'
  | 'exit';

export type SituationType =
  | 'panic'
  | 'relationship'
  | 'work'
  | 'suicidal'
  | 'overthinking'
  | 'shame'
  | 'anger'
  | 'loneliness'
  | 'grief'
  | 'health'
  | 'financial'
  | 'custom';

export interface SpiralSessionData {
  startedAt: number;
  situationType: SituationType | null;
  customSituation: string | null;
  thoughtDump: string | null;
  sharedWithThera: boolean;
  selectedAction: string | null;
  triggerTags: string[];
  customTrigger: string | null;
  stateStabilised: boolean | null;
  loopedBack: boolean;
  durationSeconds: number;
  reflectionLearning: string | null;
  reflectionMostHelpful: string | null;
}

export const TRIGGER_TAG_KEYS = [
  'failure',
  'rejection',
  'control',
  'uncertainty',
  'shame',
  'other',
] as const;

export type TriggerTagKey = typeof TRIGGER_TAG_KEYS[number];
export type TriggerTag = string;

export const NEXT_ACTION_IDS = ['walk', 'water', 'pause', 'message'] as const;

export const NEXT_ACTION_ICON: Record<typeof NEXT_ACTION_IDS[number], LucideIcon> = {
  walk: Footprints,
  water: GlassWater,
  pause: Pause,
  message: MessageCircle,
};

export const SITUATION_ICON: Record<SituationType, LucideIcon> = {
  panic: Wind,
  relationship: HeartCrack,
  work: Briefcase,
  overthinking: Repeat,
  shame: CloudRain,
  anger: Flame,
  loneliness: UserRound,
  grief: Feather,
  health: Stethoscope,
  financial: Wallet,
  suicidal: LifeBuoy,
  custom: PenLine,
};

export const SITUATION_ORDER: SituationType[] = [
  'panic',
  'relationship',
  'work',
  'overthinking',
  'shame',
  'anger',
  'loneliness',
  'grief',
  'health',
  'financial',
  'suicidal',
  'custom',
];

export const CRISIS_KEYWORDS = [
  'self-harm', 'suicide', 'kill myself', 'end it',
  "can't go on", 'want to die', 'hurt myself',
];

export interface ProtocolStage {
  title: string;
  instruction: string;
  durationSeconds: number;
}

export const PROTOCOL_STAGE_DURATIONS: Record<SituationType, number[]> = {
  panic: [30, 20, 45, 20, 15],
  relationship: [25, 25, 30, 25, 15],
  work: [20, 25, 30, 20, 15],
  suicidal: [20, 20, 20, 20, 15],
  overthinking: [25, 25, 30, 20, 15],
  shame: [25, 25, 30, 20, 15],
  anger: [25, 25, 25, 25, 15],
  loneliness: [25, 20, 30, 25, 15],
  grief: [25, 25, 30, 20, 15],
  health: [25, 25, 30, 20, 15],
  financial: [25, 25, 30, 20, 15],
  custom: [25, 25, 30, 20, 15],
};
