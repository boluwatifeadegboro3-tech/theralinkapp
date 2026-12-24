import { useEffect, useRef, useState } from 'react';
import { Check, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useSay } from '@/i18n/plain';

const TIMER_OPTIONS = [1, 3, 5] as const;

/**
 * Turns a lesson exercise into homework the person actually does: tick each
 * step off, and optionally run a short practice timer.
 */
export function PracticeSteps({ steps, storageKey }: { steps: string[]; storageKey: string }) {
  const say = useSay();
  const [done, setDone] = useState<boolean[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      const parsed = raw ? (JSON.parse(raw) as boolean[]) : [];
      return steps.map((_, i) => parsed[i] === true);
    } catch {
      return steps.map(() => false);
    }
  });
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(done)); } catch { /* storage blocked */ }
  }, [done, storageKey]);

  const [minutes, setMinutes] = useState<number>(3);
  const [left, setLeft] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const tick = useRef<number | null>(null);
  useEffect(() => {
    if (!running) return;
    tick.current = window.setInterval(() => {
      setLeft((s) => {
        if (s === null || s <= 1) { setRunning(false); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => { if (tick.current) window.clearInterval(tick.current); };
  }, [running]);

  const count = done.filter(Boolean).length;
  const all = count === steps.length && steps.length > 0;
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {say('Steps: {{done}} of {{total}} done', { done: count, total: steps.length })}
        </p>
        <ul className="mt-2 space-y-2">
          {steps.map((step, i) => (
            <li key={i}>
              <button
                type="button"
                role="checkbox"
                aria-checked={done[i]}
                onClick={() => setDone((d) => d.map((v, j) => (j === i ? !v : v)))}
                className={cn(
                  'flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm leading-relaxed transition-colors',
                  done[i] ? 'border-primary/40 bg-primary/10 text-foreground' : 'border-border bg-background text-foreground hover:border-primary/40',
                )}
              >
                <span className={cn('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border', done[i] ? 'border-primary bg-primary text-primary-foreground' : 'border-border')}>
                  {done[i] && <Check className="h-3.5 w-3.5" aria-hidden />}
                </span>
                <span>{step}</span>
              </button>
            </li>
          ))}
        </ul>
        {all && <p className="mt-3 text-sm font-medium text-primary" role="status">{say('Practice complete. Nice work taking the time.')}</p>}
      </div>

      <div className="rounded-xl border border-border bg-background p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{say('Practice timer')}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {left === null ? (
            <>
              <div role="radiogroup" aria-label={say('Timer length')} className="flex gap-1">
                {TIMER_OPTIONS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={minutes === m}
                    onClick={() => setMinutes(m)}
                    className={cn('rounded-full border px-3 py-1 text-sm', minutes === m ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-foreground')}
                  >
                    {say('{{minutes}} min', { minutes: m })}
                  </button>
                ))}
              </div>
              <Button type="button" size="sm" onClick={() => { setLeft(minutes * 60); setRunning(true); }}>
                <Play className="mr-1 h-4 w-4" aria-hidden /> {say('Start')}
              </Button>
            </>
          ) : (
            <>
              <span className="font-display text-2xl tabular-nums text-foreground" aria-live="polite">{left === 0 ? say('Time is up') : fmt(left)}</span>
              {left > 0 && (
                <Button type="button" size="sm" variant="outline" onClick={() => setRunning((r) => !r)}>
                  {running ? <><Pause className="mr-1 h-4 w-4" aria-hidden /> {say('Pause')}</> : <><Play className="mr-1 h-4 w-4" aria-hidden /> {say('Resume')}</>}
                </Button>
              )}
              <Button type="button" size="sm" variant="ghost" onClick={() => { setRunning(false); setLeft(null); }}>
                <RotateCcw className="mr-1 h-4 w-4" aria-hidden /> {say('Reset')}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
