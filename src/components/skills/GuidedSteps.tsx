import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Pace = 'slow' | 'gentle' | 'steady';
const PACES: Record<Pace, { label: string; rate: number; pauseMs: number }> = {
  slow: { label: 'Slow', rate: 0.72, pauseMs: 9000 },
  gentle: { label: 'Gentle', rate: 0.82, pauseMs: 6500 },
  steady: { label: 'Steady', rate: 0.92, pauseMs: 4500 },
};

function pickSoftVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  const lang = document.documentElement.lang || 'en';
  const same = voices.filter((v) => v.lang?.toLowerCase().startsWith(lang.slice(0, 2)));
  const pool = same.length ? same : voices;
  return (
    pool.find((v) => /samantha|serena|karen|moira|female|google uk english female|natural/i.test(v.name)) ??
    pool[0]
  );
}

/**
 * A calm, one-step-at-a-time guide. Each step is read aloud slowly, then the
 * guide waits quietly before moving on. Nothing is shown as a wall of text.
 */
export function GuidedSteps({
  steps,
  onFinish,
  finishLabel,
}: {
  steps: string[];
  onFinish: () => void;
  finishLabel: string;
}) {
  const [index, setIndex] = useState(0);
  const [voiceOn, setVoiceOn] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [pace, setPace] = useState<Pace>('gentle');
  const timer = useRef<number | null>(null);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const last = index >= steps.length - 1;

  const clear = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
    if (supported) window.speechSynthesis.cancel();
  }, [supported]);

  useEffect(() => {
    clear();
    if (!playing || !steps[index]) return;
    const cfg = PACES[pace];
    const advance = () => {
      if (!last) timer.current = window.setTimeout(() => setIndex((i) => i + 1), cfg.pauseMs);
    };
    if (voiceOn && supported) {
      const u = new SpeechSynthesisUtterance(steps[index]);
      u.rate = cfg.rate;
      u.pitch = 0.95;
      u.volume = 0.9;
      const v = pickSoftVoice();
      if (v) u.voice = v;
      u.onend = advance;
      // A short breath before speaking so it never feels rushed.
      timer.current = window.setTimeout(() => window.speechSynthesis.speak(u), 700);
    } else {
      timer.current = window.setTimeout(
        () => { if (!last) setIndex((i) => i + 1); },
        cfg.pauseMs + steps[index].length * 45,
      );
    }
    return clear;
  }, [index, playing, voiceOn, pace, steps, last, supported, clear]);

  useEffect(() => clear, [clear]);

  if (!steps.length) {
    return <Button onClick={onFinish} className="w-full" size="lg">{finishLabel}</Button>;
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Step {index + 1} of {steps.length}</span>
        <div className="flex gap-1" role="group" aria-label="Pace">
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
              {PACES[p].label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-1 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-primary transition-all duration-700" style={{ width: `${((index + 1) / steps.length) * 100}%` }} />
      </div>

      <div className="flex min-h-[140px] items-center justify-center rounded-2xl bg-muted/40 px-6 py-8">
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
        <Button variant="ghost" size="icon" aria-label="Previous step" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <Button variant="outline" size="icon" aria-label={playing ? 'Pause guide' : 'Resume guide'} onClick={() => setPlaying((p) => !p)}>
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </Button>
        {supported && (
          <Button variant="ghost" size="icon" aria-label={voiceOn ? 'Turn voice off' : 'Turn voice on'} onClick={() => setVoiceOn((v) => !v)}>
            {voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </Button>
        )}
        <Button variant="ghost" size="icon" aria-label="Next step" disabled={last} onClick={() => setIndex((i) => Math.min(steps.length - 1, i + 1))}>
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
