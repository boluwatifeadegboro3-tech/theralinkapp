import { useReading } from '@/hooks/useReading';
import type React from "react";
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, Cloud, Coffee, Ear, Eye, Flower2, Footprints, Grab, Hand, Heart, MessageCircle, Music, PenLine, Snowflake, Sunrise, type LucideIcon } from 'lucide-react';

type Kind =
  | 'breathe-in' | 'breathe-out' | 'hold' | 'see' | 'touch' | 'hear' | 'smell' | 'taste'
  | 'body' | 'tense' | 'cold' | 'write' | 'think' | 'move' | 'heart' | 'talk' | 'calendar' | 'wave' | 'hum' | 'eyes';

const RULES: [RegExp, Kind][] = [
  [/\bhum|vibration|voo\b/i, 'hum'],
  [/peripheral|gaze|soften your eyes|horizon/i, 'eyes'],
  [/\bsee\b|look around|notice .* colou?r/i, 'see'],
  [/\btouch\b|feel .* texture|hand on|hands on|hug/i, 'touch'],
  [/\bhear\b|sound|listen/i, 'hear'],
  [/\bsmell\b/i, 'smell'],
  [/\btaste\b/i, 'taste'],
  [/\bhold\b.*(breath|empty|count)|hold your breath|hold for/i, 'hold'],
  [/exhale|breathe out|blow|sigh|whoosh/i, 'breathe-out'],
  [/inhale|breathe in|breath in|deep breath/i, 'breathe-in'],
  [/tense|squeeze|clench|curl|fist|scrunch/i, 'tense'],
  [/cold|ice|water/i, 'cold'],
  [/urge|wave|surf/i, 'wave'],
  [/write|jot|list|note down/i, 'write'],
  [/schedule|time each day|minutes|timer|calendar/i, 'calendar'],
  [/say|ask|tell|speak|request|conversation/i, 'talk'],
  [/kind|compassion|friend|gentle|warm/i, 'heart'],
  [/walk|move|stand|stretch|exercise|activity/i, 'move'],
  [/body|toes|shoulders|scan|feet|jaw/i, 'body'],
];

const CATEGORY_DEFAULT: Record<string, Kind> = {
  breathing: 'breathe-in', grounding: 'body', cognitive: 'think',
  behavioral: 'move', emotional: 'heart', social: 'talk',
};

export function pickVisual(text: string, category?: string): Kind {
  for (const [re, k] of RULES) if (re.test(text)) return k;
  return CATEGORY_DEFAULT[category ?? ''] ?? 'think';
}

const ICON: Partial<Record<Kind, LucideIcon>> = {
  see: Eye, touch: Hand, hear: Ear, smell: Flower2, taste: Coffee, write: PenLine, think: Cloud,
  move: Footprints, heart: Heart, talk: MessageCircle, calendar: CalendarDays, cold: Snowflake, eyes: Sunrise, hum: Music,
};

const CAPTION: Record<Kind, string> = {
  'breathe-in': 'Breathe in as the circle grows', 'breathe-out': 'Breathe out as the circle shrinks',
  hold: 'Hold gently, no strain', see: 'Look around slowly', touch: 'Notice what you can feel',
  hear: 'Listen to the sounds around you', smell: 'Notice any scent', taste: 'Notice the taste in your mouth',
  body: 'Move your attention slowly through your body', tense: 'Squeeze, then let go',
  cold: 'Let the cool feeling settle you', write: 'Put it into words', think: 'Look at the thought from a step back',
  move: 'Take one small action', heart: 'Offer yourself some warmth', talk: 'Say it simply and calmly',
  calendar: 'Give it a set time', wave: 'Let the urge rise and fall like a wave', hum: 'Feel the hum in your chest',
  eyes: 'Soften your eyes and widen your view',
};

/** A gentle animated picture that shows what the current step asks you to do. */
export function StepVisual({ text, category }: { text: string; category?: string }) {
  const { read } = useReading();
  const kind = pickVisual(text, category);
  const reduce = useReducedMotion();
  const loop = { repeat: Infinity, ease: 'easeInOut' as const };

  let art: React.JSX.Element;
  if (kind === 'breathe-in' || kind === 'breathe-out' || kind === 'hold') {
    const scale = kind === 'breathe-in' ? [0.6, 1] : kind === 'breathe-out' ? [1, 0.6] : [0.85, 0.85];
    art = (
      <div className="relative flex h-24 w-24 items-center justify-center">
        <motion.div
          className="absolute inset-0 rounded-full bg-primary/20"
          animate={reduce ? undefined : { scale }}
          transition={{ duration: 4, ...loop, repeatType: 'loop' }}
        />
        <div className="h-10 w-10 rounded-full bg-primary/60" />
      </div>
    );
  } else if (kind === 'wave') {
    art = (
      <svg viewBox="0 0 120 40" className="h-20 w-40 text-primary">
        <motion.path
          d="M0 25 Q 15 5 30 25 T 60 25 T 90 25 T 120 25"
          fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"
          animate={reduce ? undefined : { x: [-30, 0] }}
          transition={{ duration: 3, ...loop }}
        />
      </svg>
    );
  } else if (kind === 'tense') {
    art = (
      <motion.div
        className="text-primary"
        animate={reduce ? undefined : { scale: [1, 0.8, 0.8, 1.08, 1] }}
        transition={{ duration: 5, ...loop, times: [0, 0.2, 0.5, 0.6, 1] }}
      ><Grab className="h-12 w-12" strokeWidth={1.5} aria-hidden="true" /></motion.div>
    );
  } else if (kind === 'body') {
    art = (
      <div className="relative h-24 w-14">
        <svg viewBox="0 0 40 80" className="h-full w-full text-primary/40"><circle cx="20" cy="10" r="8" fill="currentColor" /><rect x="10" y="20" width="20" height="35" rx="8" fill="currentColor" /><rect x="11" y="55" width="7" height="24" rx="3" fill="currentColor" /><rect x="22" y="55" width="7" height="24" rx="3" fill="currentColor" /></svg>
        <motion.div className="absolute inset-x-0 h-1.5 rounded-full bg-primary" animate={reduce ? undefined : { top: ['95%', '0%'] }} transition={{ duration: 6, ...loop }} />
      </div>
    );
  } else {
    const Icon = ICON[kind] ?? Cloud;
    art = (
      <motion.div
        className="text-primary"
        animate={reduce ? undefined : { y: [0, -6, 0], opacity: [0.85, 1, 0.85] }}
        transition={{ duration: 3, ...loop }}
      ><Icon className="h-12 w-12" strokeWidth={1.5} aria-hidden="true" /></motion.div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2 py-2" aria-hidden="true">
      <div className="flex h-28 items-center justify-center">{art}</div>
      <p className="text-xs text-muted-foreground">{read(CAPTION[kind])}</p>
    </div>
  );
}
