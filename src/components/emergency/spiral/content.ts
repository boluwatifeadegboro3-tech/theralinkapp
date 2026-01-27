import type { SpiralFeeling, MatchedContent } from './types';

export const CONTAINMENT_MESSAGES = [
  "I've got you.",
  "Let's slow this down together.",
  "You're safe here.",
];

export const MATCHED_SUPPORT: Record<SpiralFeeling, MatchedContent> = {
  'racing-thoughts': {
    title: "Let's slow your thoughts down.",
    regulation: "Right now, just notice where you are. Feel your hands. The air around you. Your thoughts are moving fast, but you don't have to follow them.",
    duration: 12,
  },
  'emotionally-overwhelmed': {
    title: "It's okay to feel this much.",
    regulation: "You don't have to understand it all right now. You just have to let it be here. Breathe. This wave will crest and pass.",
    duration: 12,
  },
  'panicky-body': {
    title: "Your body is speaking loudly.",
    regulation: "Press your feet into the ground. Push down. Feel the pressure. Now, one long exhale. Let your body know you're safe.",
    cue: "Exhale slowly now...",
    duration: 14,
  },
  'numb-detached': {
    title: "You're still here.",
    regulation: "Touch something near you. Notice the texture. The temperature. You're coming back. Slowly. There's no rush.",
    duration: 12,
  },
  'everything-wrong': {
    title: "That's okay.",
    regulation: "When everything feels wrong, start here: one breath in, one breath out. That's enough for this moment.",
    cue: "Breathe with me...",
    duration: 12,
  },
};

export const FEELING_OPTIONS: { value: SpiralFeeling; label: string }[] = [
  { value: 'racing-thoughts', label: "My thoughts won't stop" },
  { value: 'emotionally-overwhelmed', label: "I feel emotionally overwhelmed" },
  { value: 'panicky-body', label: "I feel panicky in my body" },
  { value: 'numb-detached', label: "I feel numb or detached" },
  { value: 'everything-wrong', label: "I'm not sure — everything feels wrong" },
];
