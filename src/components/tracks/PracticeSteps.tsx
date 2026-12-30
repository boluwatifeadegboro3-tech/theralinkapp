import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSay } from '@/i18n/plain';

/** The steps of a lesson's exercise, each ticked off as it is done. The ticks stay on this device. */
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

  return (
    <div>
      <ul>
        {steps.map((step, i) => (
          <li key={i} className="border-t border-border">
            <button
              type="button"
              role="checkbox"
              aria-checked={done[i]}
              onClick={() => setDone((d) => d.map((v, j) => (j === i ? !v : v)))}
              className="flex min-h-[48px] w-full items-start gap-3 py-3.5 text-start text-base leading-6 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className={cn('mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px]', done[i] ? 'border-forest bg-forest text-background' : 'border-muted-foreground/60')}>
                {done[i] && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              </span>
              <span>{step}</span>
            </button>
          </li>
        ))}
      </ul>
      {steps.length > 0 && done.every(Boolean) && <p className="border-t border-border pt-3.5 text-[15px] font-medium text-forest" role="status">{say('Practice complete. Nice work taking the time.')}</p>}
    </div>
  );
}
