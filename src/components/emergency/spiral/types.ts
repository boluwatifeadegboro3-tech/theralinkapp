export type SpiralPhase = 
  | 'containment'
  | 'deceleration'
  | 'orientation'
  | 'matched-support'
  | 'stabilization'
  | 'ai-chat';

export type SpiralFeeling = 
  | 'racing-thoughts'
  | 'emotionally-overwhelmed'
  | 'panicky-body'
  | 'numb-detached'
  | 'everything-wrong';

export interface MatchedContent {
  title: string;
  regulation: string;
  cue?: string;
  duration: number; // seconds before continue appears
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
