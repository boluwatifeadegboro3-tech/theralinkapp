import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { closestChoice, type WordChoice } from './wordScales';

export interface RatingItem {
  key: string;
  question: string;
  /** The words to choose from. */
  choices: WordChoice[];
}

/** Answers in words, easiest first. */
export function WordChoices({ label, choices, value, onPick }: { label: string; choices: WordChoice[]; value: number | null; onPick: (v: number) => void }) {
  const chosen = closestChoice(choices, value);
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2.5">
      {choices.map((c) => (
        <button
          key={c.value}
          type="button"
          aria-pressed={chosen === c}
          onClick={() => onPick(c.value)}
          className={cn(
            'min-h-12 rounded-full border-[1.5px] px-5 py-2.5 text-start text-[17px] font-medium leading-snug transition-colors tap-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            chosen === c ? 'border-forest bg-[hsl(var(--sage-pale))] text-forest' : 'border-foreground/15 bg-card text-foreground hover:border-forest/50',
          )}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

/**
 * One rating per screen. Tapping an answer shows it briefly, then moves on;
 * every question can be skipped, and Back keeps earlier answers.
 */
export function RatingSteps({ items, values, onChange, onDone, kicker, doneLabel, busy = false, autoAdvanceMs = 450 }: {
  items: RatingItem[];
  values: Record<string, number | null>;
  onChange: (key: string, value: number) => void;
  onDone: () => void;
  kicker: (index: number, total: number) => string;
  doneLabel: string;
  busy?: boolean;
  autoAdvanceMs?: number;
}) {
  const { t } = useTranslation('dashboard');
  const [index, setIndex] = useState(0);
  const timer = useRef<number | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
  useEffect(() => { headingRef.current?.focus(); }, [index]);

  const item = items[index];
  const last = index === items.length - 1;
  const next = () => { if (last) onDone(); else setIndex((i) => i + 1); };
  const pick = (v: number) => {
    onChange(item.key, v);
    if (timer.current) window.clearTimeout(timer.current);
    if (!last) timer.current = window.setTimeout(next, autoAdvanceMs);
  };
  const value = values[item.key] ?? null;

  return (
    <div className="text-start">
      <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-forest">{kicker(index, items.length)}</p>
      <h2 ref={headingRef} tabIndex={-1} className="font-display text-foreground outline-none mt-3 text-[30px] leading-[1.2] tracking-tight">
        {item.question}
      </h2>
      <div className="mt-6 text-start">
        <WordChoices label={item.question} choices={item.choices} value={value} onPick={pick} />
      </div>
      <div className="mt-8 flex flex-col items-center gap-3">
        {last ? (
          <button type="button" onClick={onDone} disabled={busy} className="flex h-14 w-full max-w-md items-center justify-center rounded-full bg-forest text-[16px] font-semibold text-forest-foreground disabled:opacity-60">
            {doneLabel}
          </button>
        ) : (
          <p className="text-[14px] text-muted-foreground">{t('ratingSteps.tapToGoOn', 'Tap an answer to go on')}</p>
        )}
        <div className="flex gap-6">
          {index > 0 && (
            <button type="button" onClick={() => setIndex((i) => i - 1)} className="min-h-11 text-[15px] font-semibold text-muted-foreground underline-offset-4 hover:underline">
              {t('ratingSteps.previous', 'Previous')}
            </button>
          )}
          {!last && (
            <button type="button" onClick={next} className="min-h-11 text-[15px] font-semibold text-forest underline-offset-4 hover:underline">
              {t('ratingSteps.skip', 'Skip this one')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
