import type { SpiralFeeling, MatchedContent } from './types';
import i18n from '@/i18n';

const t = (key: string) => i18n.t(key, { ns: 'emergency' });

export const getContainmentMessage = (): string => {
  const messages = i18n.t('containment.messages', { ns: 'emergency', returnObjects: true }) as string[];
  return messages[Math.floor(Math.random() * messages.length)];
};

export const getMatchedSupport = (feeling: SpiralFeeling): MatchedContent => {
  const durations: Record<SpiralFeeling, number> = {
    'racing-thoughts': 12,
    'emotionally-overwhelmed': 12,
    'panicky-body': 14,
    'numb-detached': 12,
    'everything-wrong': 12,
  };

  return {
    title: t(`matched.${feeling}.title`),
    regulation: t(`matched.${feeling}.regulation`),
    cue: i18n.exists(`emergency:matched.${feeling}.cue`) ? t(`matched.${feeling}.cue`) : undefined,
    duration: durations[feeling],
  };
};

export const getFeelingOptions = (): { value: SpiralFeeling; label: string }[] => {
  const feelings: SpiralFeeling[] = [
    'racing-thoughts',
    'emotionally-overwhelmed',
    'panicky-body',
    'numb-detached',
    'everything-wrong',
  ];
  return feelings.map(f => ({
    value: f,
    label: t(`feelings.${f}`),
  }));
};

// Keep backward-compatible exports for components that import these directly
export const CONTAINMENT_MESSAGES = ["I've got you.", "Let's slow this down together.", "You're safe here."];
export const MATCHED_SUPPORT: Record<SpiralFeeling, MatchedContent> = {
  'racing-thoughts': { title: '', regulation: '', duration: 12 },
  'emotionally-overwhelmed': { title: '', regulation: '', duration: 12 },
  'panicky-body': { title: '', regulation: '', cue: '', duration: 14 },
  'numb-detached': { title: '', regulation: '', duration: 12 },
  'everything-wrong': { title: '', regulation: '', cue: '', duration: 12 },
};
export const FEELING_OPTIONS: { value: SpiralFeeling; label: string }[] = [
  { value: 'racing-thoughts', label: '' },
  { value: 'emotionally-overwhelmed', label: '' },
  { value: 'panicky-body', label: '' },
  { value: 'numb-detached', label: '' },
  { value: 'everything-wrong', label: '' },
];
