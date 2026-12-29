import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { closestChoice, type WordChoice } from './wordScales';

export interface RatingItem {
  key: string;
  question: string;
  /** 0-10 scale labels. Ignored when `choices` is given. */
  low?: string;
  high?: string;
  /** Words to choose from instead of a 0-10 scale. */
  choices?: WordChoice[];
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

/** A 0-10 scale as large tap targets, used in the weekly check-up. */
function ScaleButtons({ label, value, onPick, low, high }: { label: string; value: number | null; onPick: (v: number) => void; low?: string; high?: string }) {
  const { t } = useTranslation('dashboard');
  return (
    <div>
      <div role="group" aria-label={label} className="grid grid-cols-6 gap-2 sm:grid-cols-11">
        {Array.from({ length: 11 }, (_, v) => (
          <button
            key={v}
            type="button"
            aria-pressed={value === v}
            aria-label={t('ratingSteps.valueAria', '{{label}}: {{value}} out of 10', { label, value: v })}
            onClick={() => onPick(v)}
            className={cn(
              'h-12 rounded-2xl border text-[17px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              value === v ? 'border-forest bg-forest text-forest-foreground' : 'border-border bg-card text-foreground hover:border-forest/50',
            )}
          >
            {v}
          </button>
        ))}
      </div>
      {(low || high) && (
        <div className="mt-3 flex justify-between gap-4 text-[12.5px] text-muted-foreground">
          <span>0 · {low}</span>
          <span className="text-right">10 · {high}</span>
        </div>
      )}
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
  const words = !!item.choices;

  return (
    <div className={words ? 'text-start' : 'text-center'}>
      <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-forest">{kicker(index, items.length)}</p>
      <h2 ref={headingRef} tabIndex={-1} className={cn('font-display text-foreground outline-none', words ? 'mt-3 text-[30px] leading-[1.2] tracking-tight' : 'mx-auto mt-4 max-w-sm text-[27px] leading-tight')}>
        {item.question}
      </h2>
      <div className="mt-6 text-start">
        {item.choices ? (
          <WordChoices label={item.question} choices={item.choices} value={value} onPick={pick} />
        ) : (
          <ScaleButtons label={item.question} value={value} onPick={pick} low={item.low} high={item.high} />
        )}
      </div>
      {!words && (
        <p className="mt-6 h-7 font-display text-[20px] italic text-foreground" aria-live="polite">
          {value !== null ? t('ratingSteps.outOfTen', '{{value}} out of 10', { value }) : ''}
        </p>
      )}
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
