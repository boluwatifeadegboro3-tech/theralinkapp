import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export type FinderItem = {
  id: string;
  title: string;
  detail: string;
  meta?: string;
  text: string;
};

const STOP_WORDS = new Set([
  'i', 'im', 'ive', 'am', 'a', 'an', 'the', 'and', 'or', 'but', 'to', 'of', 'in', 'on', 'at', 'it', 'is',
  'my', 'me', 'for', 'with', 'about', 'feel', 'feeling', 'been', 'have', 'has', 'so', 'that', 'this',
  'cant', 'dont', 'keep', 'keeps', 'really', 'very', 'just', 'like', 'what', 'when', 'how', 'not',
]);

/** Words people actually use, mapped onto the language the catalogue uses. */
const SYNONYMS: Record<string, string[]> = {
  anxious: ['anxiety', 'panic', 'worry', 'nervous', 'fear'],
  anxiety: ['anxious', 'panic', 'worry'],
  panic: ['anxiety', 'breathing', 'grounding'],
  worry: ['anxiety', 'worry', 'overthinking', 'rumination'],
  overthinking: ['rumination', 'thought', 'worry'],
  spiral: ['rumination', 'overthinking', 'grounding'],
  sad: ['low mood', 'depression', 'mood'],
  low: ['low mood', 'depression', 'mood'],
  depressed: ['depression', 'low mood'],
  numb: ['low mood', 'flat', 'depression'],
  tired: ['burnout', 'energy', 'fatigue', 'sleep'],
  exhausted: ['burnout', 'energy', 'fatigue'],
  burnout: ['burnout', 'energy', 'fatigue'],
  sleep: ['sleep', 'rest', 'bed'],
  angry: ['anger', 'conflict', 'emotional regulation'],
  anger: ['anger', 'conflict', 'emotional regulation'],
  stressed: ['stress', 'breathing', 'regulation'],
  overwhelmed: ['overwhelm', 'grounding', 'breathing', 'stress'],
  lonely: ['loneliness', 'social', 'connection'],
  partner: ['relationship', 'boundaries', 'conflict'],
  family: ['relationship', 'boundaries', 'family'],
  work: ['work', 'focus', 'burnout', 'stress'],
  grief: ['grief', 'loss', 'bereavement'],
  loss: ['grief', 'loss'],
  confidence: ['self-worth', 'confidence', 'social'],
  trauma: ['trauma', 'grounding', 'safety'],
  urge: ['addiction', 'urge', 'recovery'],
  money: ['money', 'financial'],
};

function tokens(text: string): string[] {
  const base = text
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
  const expanded = base.flatMap((word) => [word, ...(SYNONYMS[word] ?? [])]);
  return Array.from(new Set(expanded));
}

export function matchItems<T extends FinderItem>(items: T[], need: string, limit = 4): T[] {
  const words = tokens(need);
  if (!words.length) return [];
  return items
    .map((item) => {
      const haystack = item.text.toLowerCase();
      const score = words.reduce((total, word) => (haystack.includes(word) ? total + 1 : total), 0);
      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.item);
}

type Props = {
  heading: string;
  placeholder: string;
  items: FinderItem[];
  emptyText: string;
  onOpen: (item: FinderItem) => void;
  openLabel?: string;
};

/**
 * One text box. The person writes what they are going through and gets back
 * only the things that actually match — no quiz, no categories, no filler.
 */
export function NeedFinder({ heading, placeholder, items, emptyText, onOpen, openLabel = 'Open' }: Props) {
  const [need, setNeed] = useState('');
  const [submitted, setSubmitted] = useState('');
  const results = useMemo(() => matchItems(items, submitted), [items, submitted]);

  return (
    <section className="rounded-xl border border-border bg-card p-4 sm:p-5" aria-labelledby="need-finder-heading">
      <h2 id="need-finder-heading" className="font-display text-lg">{heading}</h2>
      <form
        className="mt-3 flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(need.trim().slice(0, 300));
        }}
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={need}
            onChange={(event) => setNeed(event.target.value)}
            placeholder={placeholder}
            className="pl-9"
            maxLength={300}
            aria-label={heading}
          />
        </div>
        <Button type="submit" disabled={!need.trim()}>Show me</Button>
      </form>

      {submitted && (
        <div className="mt-4 space-y-2">
          {results.length === 0 ? (
            <p className="text-sm text-muted-foreground">{emptyText}</p>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpen(item)}
                className="w-full rounded-lg border border-border bg-background p-3.5 text-left transition-colors hover:border-primary/40"
              >
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{item.detail}</p>
                <p className="mt-1.5 text-xs text-primary">{item.meta ? `${item.meta} · ${openLabel}` : openLabel}</p>
              </button>
            ))
          )}
        </div>
      )}
    </section>
  );
}
