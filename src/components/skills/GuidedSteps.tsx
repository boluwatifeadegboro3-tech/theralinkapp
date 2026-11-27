import { supabase } from '@/integrations/supabase/client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { StepVisual } from './StepVisual';

type Pace = 'slow' | 'gentle' | 'steady';
const narrationCache = new Map<string, Promise<string | null>>();
function narrationUrl(text: string): Promise<string | null> {
  if (!narrationCache.has(text)) {
    narrationCache.set(text, supabase.functions
      .invoke('guide-narration', { body: { guideId: 'daily-practice', text } })
      .then(({ data, error }) => (error || !data?.url ? null : (data.url as string)))
      .catch(() => null));
  }
  return narrationCache.get(text)!;
}

const PACES: Record<Pace, { rate: number; pauseMs: number }> = {
  slow: { rate: 0.72, pauseMs: 9000 },
  gentle: { rate: 0.82, pauseMs: 6500 },
  steady: { rate: 0.92, pauseMs: 4500 },
};

function pickSoftVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  // Compare base language subtags, not the first two letters: 3-letter codes
  // such as 'fil' would otherwise match Finnish ('fi-FI') voices. Some
  // platforms still label Filipino voices with the older 'tl' code.
  const baseOf = (code: string) => {
    const base = code.toLowerCase().split(/[-_]/)[0];
    return base === 'tl' ? 'fil' : base;
  };
  const lang = baseOf(document.documentElement.lang || 'en');
  const same = voices.filter((v) => v.lang && baseOf(v.lang) === lang);
  const pool = same.length ? same : voices;
  // Prefer the higher-quality "Natural"/"Neural"/"Online" voices Chrome and
  // Edge expose where available — they sound noticeably less robotic than
  // the platform default — before falling back to the old name heuristic.
  return (
    pool.find((v) => /natural|neural|online|premium|enhanced/i.test(v.name)) ??
    pool.find((v) => /samantha|serena|karen|moira|female|google uk english female/i.test(v.name)) ??
    pool[0]
  );
}

/** Splits a step's text into sentence-sized chunks so narration reads as a
 * sequence of short, separately-paced utterances with a breath between
 * them, instead of one flat run-on line — the biggest single thing that
 * makes browser TTS sound mechanical. */
function sentenceChunks(text: string): string[] {
  const parts = text.split(/(?<=[.!?:])\s+/).map((part) => part.trim()).filter(Boolean);
  return parts.length ? parts : [text];
}

/** A touch of per-utterance variation so consecutive lines don't sound
 * identically metronomic. */
function jitter(base: number, amount: number): number {
  return base + (Math.random() * 2 - 1) * amount;
}

/**
 * A calm, one-step-at-a-time guide. Each step is read aloud slowly, then the
 * guide waits quietly before moving on. Nothing is shown as a wall of text.
 */
export function GuidedSteps({
  steps,
  onFinish,
  finishLabel,
  category,
}: {
  steps: string[];
  category?: string;
  onFinish: () => void;
  finishLabel: string;
}) {
  const { t } = useTranslation('skills');
  const [index, setIndex] = useState(0);
  const [voiceOn, setVoiceOn] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [pace, setPace] = useState<Pace>('gentle');
  const [replayTick, setReplayTick] = useState(0);
  const timer = useRef<number | null>(null);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const last = index >= steps.length - 1;

  const clear = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    if (supported) window.speechSynthesis.cancel();
  }, [supported]);

  const replay = useCallback(() => {
    setPlaying(true);
    setReplayTick((value) => value + 1);
  }, []);

  useEffect(() => {
    clear();
    if (!playing || !steps[index]) return;
    const cfg = PACES[pace];
    const advance = () => {
      if (!last) timer.current = window.setTimeout(() => setIndex((i) => i + 1), cfg.pauseMs);
    };
    let cancelled = false;
    let narrator: HTMLAudioElement | null = null;
    const deviceVoice = () => {
      if (!supported) { timer.current = window.setTimeout(() => { if (!last) setIndex((i) => i + 1); }, cfg.pauseMs + steps[index].length * 45); return; }
      const chunks = sentenceChunks(steps[index]);
      const voice = pickSoftVoice();
      const speakChunk = (chunkIndex: number) => {
        if (cancelled) return;
        if (chunkIndex >= chunks.length) { advance(); return; }
        const u = new SpeechSynthesisUtterance(chunks[chunkIndex]);
        u.rate = jitter(cfg.rate, 0.03);
        u.pitch = jitter(0.97, 0.04);
        u.volume = 0.9;
        if (voice) u.voice = voice;
        u.onend = () => { timer.current = window.setTimeout(() => speakChunk(chunkIndex + 1), 220); };
        window.speechSynthesis.speak(u);
      };
      speakChunk(0);
    };
    if (voiceOn) {
      // Warm narrator voice (same as Library guides), cached per step text;
      // the device voice is only a backup.
      const text = steps[index];
      void narrationUrl(text).then((url) => {
        if (cancelled) return;
        if (!url) { deviceVoice(); return; }
        narrator = new Audio(url);
        narrator.playbackRate = pace === 'gentle' ? 0.95 : 1;
        narrator.onended = () => { if (!cancelled) advance(); };
        narrator.play().catch(() => { if (!cancelled) deviceVoice(); });
      });
      return () => { cancelled = true; narrator?.pause(); clear(); };
    }
    if (false) {
      // Spoken as a sequence of short, separately-paced sentences (with a
      // brief pause between each) rather than one long utterance — that's
      // what keeps even a multi-sentence step from sounding like a flat,
      // rushed monotone read-through.
      const chunks = sentenceChunks(steps[index]);
      const voice = pickSoftVoice();
      const speakChunk = (chunkIndex: number) => {
        if (chunkIndex >= chunks.length) { advance(); return; }
        const u = new SpeechSynthesisUtterance(chunks[chunkIndex]);
        u.rate = jitter(cfg.rate, 0.03);
        u.pitch = jitter(0.97, 0.04);
        u.volume = 0.9;
        if (voice) u.voice = voice;
        u.onend = () => { timer.current = window.setTimeout(() => speakChunk(chunkIndex + 1), 220); };
        window.speechSynthesis.speak(u);
      };
      // A short breath before speaking so it never feels rushed.
      timer.current = window.setTimeout(() => speakChunk(0), 700);
    } else {
      timer.current = window.setTimeout(
        () => { if (!last) setIndex((i) => i + 1); },
        cfg.pauseMs + steps[index].length * 45,
      );
    }
    return clear;
  }, [index, playing, voiceOn, pace, steps, last, supported, clear, replayTick]);

  useEffect(() => clear, [clear]);

  if (!steps.length) {
    return <Button onClick={onFinish} className="w-full" size="lg">{finishLabel}</Button>;
  }

  const paceLabels: Record<Pace, string> = {
    slow: t('guidedSteps.paceSlow'),
    gentle: t('guidedSteps.paceGentle'),
    steady: t('guidedSteps.paceSteady'),
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{t('guidedSteps.stepOf', { current: index + 1, total: steps.length })}</span>
        <div className="flex gap-1" role="group" aria-label={t('guidedSteps.paceLabel')}>
          {(Object.keys(PACES) as Pace[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPace(p)}
              className={cn(
                'rounded-full px-2.5 py-1 transition-colors',
                pace === p ? 'bg-primary/10 text-primary' : 'hover:text-foreground',
              )}
            >
              {paceLabels[p]}
            </button>
          ))}
        </div>
      </div>

      <div className="h-1 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-primary transition-all duration-700" style={{ width: `${((index + 1) / steps.length) * 100}%` }} />
      </div>

      <div className="flex min-h-[140px] flex-col items-center justify-center gap-2 rounded-2xl bg-muted/40 px-6 py-6">
        <StepVisual key={`v-${index}`} text={steps[index] ?? ''} category={category} />
        <AnimatePresence mode="wait">
          <motion.p
            key={index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.6 }}
            className="text-center text-lg leading-relaxed text-foreground"
          >
            {steps[index]}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-2">
        <Button variant="ghost" size="icon" aria-label={t('guidedSteps.previousStep')} disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <Button variant="outline" size="icon" aria-label={playing ? t('guidedSteps.pauseGuide') : t('guidedSteps.resumeGuide')} onClick={() => setPlaying((p) => !p)}>
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </Button>
        <Button variant="ghost" size="icon" aria-label={t('guidedSteps.replayStep')} onClick={replay}>
          <RotateCcw className="h-4 w-4" />
        </Button>
        {supported && (
          <Button variant="ghost" size="icon" aria-label={voiceOn ? t('guidedSteps.turnVoiceOff') : t('guidedSteps.turnVoiceOn')} onClick={() => setVoiceOn((v) => !v)}>
            {voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
        )}
        <Button variant="ghost" size="icon" aria-label={t('guidedSteps.nextStep')} disabled={last} onClick={() => setIndex((i) => Math.min(steps.length - 1, i + 1))}>
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      {last && (
        <Button onClick={() => { clear(); onFinish(); }} className="w-full" size="lg">
          {finishLabel}
        </Button>
      )}
    </div>
  );
}
