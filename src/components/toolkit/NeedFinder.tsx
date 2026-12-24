import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useSay } from '@/i18n/plain';

export type FinderItem = {
  id: string;
  title: string;
  detail: string;
  meta?: string;
  /** "Exercise" or "Skill" — shown so it is obvious which half it belongs to. */
  kind?: string;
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
  money: ['money', 'financial', 'stress', 'worry'],
  racing: ['overthinking', 'rumination', 'anxiety', 'sleep'],
  thoughts: ['overthinking', 'rumination', 'thought'],
  dread: ['anxiety', 'worry', 'grounding'],
  scared: ['anxiety', 'fear', 'grounding'],
  heart: ['panic', 'breathing', 'anxiety'],
  breathe: ['breathing', 'panic'],
  cry: ['low mood', 'grief', 'emotional regulation'],
  crying: ['low mood', 'grief', 'emotional regulation'],
  alone: ['loneliness', 'connection'],
  insomnia: ['sleep', 'rest'],
  awake: ['sleep', 'rest'],
  exam: ['stress', 'focus', 'anxiety'],
  boss: ['work', 'stress', 'boundaries'],
  breakup: ['grief', 'relationship', 'loss'],
  guilty: ['self-worth', 'emotional regulation'],
  shame: ['self-worth', 'emotional regulation'],
  unmotivated: ['low mood', 'energy', 'motivation'],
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

export function matchItems<T extends FinderItem>(items: T[], need: string, limit = 8): T[] {
  const words = tokens(need);
  if (!words.length) return [];
  return items
    .map((item) => {
      const haystack = `${item.title} ${item.detail} ${item.text}`.toLowerCase();
      const title = item.title.toLowerCase();
      const score = words.reduce((total, word) => {
        if (title.includes(word)) return total + 3;
        return haystack.includes(word) ? total + 1 : total;
      }, 0);
      return { item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.item);
}

type Saved = { need: string; submitted: string; opened: string[] };

function readSaved(key: string | undefined): Saved {
  if (!key) return { need: '', submitted: '', opened: [] };
  try {
    const raw = sessionStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as Saved) : null;
    if (!parsed) return { need: '', submitted: '', opened: [] };
    return {
      need: typeof parsed.need === 'string' ? parsed.need : '',
      submitted: typeof parsed.submitted === 'string' ? parsed.submitted : '',
      opened: Array.isArray(parsed.opened) ? parsed.opened.filter((v) => typeof v === 'string') : [],
    };
  } catch {
    return { need: '', submitted: '', opened: [] };
  }
}

type Props = {
  heading: string;
  placeholder: string;
  items: FinderItem[];
  emptyText: string;
  onOpen: (item: FinderItem) => void;
  openLabel?: string;
  /**
   * When set, what was written, what came back and what has already been
   * opened survive leaving the page and coming back, so the next suggestion
   * can be started straight away.
   */
  storageKey?: string;
};

/**
 * One text box. The person writes what they are going through and gets back
 * only the things that actually match — no quiz, no categories, no filler.
 */
export function NeedFinder({ heading, placeholder, items, emptyText, onOpen, openLabel, storageKey }: Props) {
  const say = useSay();
  const { t } = useTranslation('tools');
  const resolvedOpenLabel = openLabel ?? t('needFinder.open');
  const initial = useMemo(() => readSaved(storageKey), [storageKey]);
  const [need, setNeed] = useState(initial.need);
  const [submitted, setSubmitted] = useState(initial.submitted);
  const [opened, setOpened] = useState<string[]>(initial.opened);
  // Results follow what is typed, so nobody has to guess the right button.
  const query = need.trim() ? need : submitted;
  const results = useMemo(() => matchItems(items, query), [items, query]);
  const showResults = query.trim().length > 2;
  const clear = () => { setNeed(''); setSubmitted(''); setOpened([]); };

  useEffect(() => {
    if (!storageKey) return;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ need, submitted, opened }));
    } catch {
      /* storage full or blocked — the finder still works for this visit */
    }
  }, [storageKey, need, submitted, opened]);

  return (
    <section className="rounded-xl border border-border bg-card p-4 sm:p-5" aria-labelledby="need-finder-heading">
      <h2 id="need-finder-heading" className="font-display text-lg">{heading}</h2>
      <form
        className="mt-3 flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(need.trim().slice(0, 300));
          setOpened([]);
        }}
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={need}
            onChange={(event) => setNeed(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Escape') clear(); }}
            placeholder={placeholder}
            className="pl-9 pr-9"
            maxLength={300}
            aria-label={heading}
          />
          {need && (
            <button type="button" onClick={clear} aria-label={say('Clear search')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            type="submit"
            disabled={!need.trim()}
            className="flex-1 sm:flex-none"
            onClick={(event) => {
              // Done opens the best match straight away.
              if (results[0] && need.trim()) {
                event.preventDefault();
                setSubmitted(need.trim().slice(0, 300));
                onOpen(results[0]);
              }
            }}
          >
            {say('Done')}
          </Button>
          {(need || submitted) && (
            <Button type="button" variant="outline" onClick={clear} className="flex-1 sm:flex-none">{say('Cancel')}</Button>
          )}
        </div>
      </form>

      {showResults && (
        <div className="mt-4 space-y-2">
          {results.length === 0 ? (
            <p className="text-sm text-muted-foreground">{emptyText}</p>
          ) : (
            <>
              <p className="text-xs text-muted-foreground">
                {t('needFinder.basedOnWhatYouWrote')}
              </p>
              {results.map((item) => {
                const done = opened.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setOpened((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
                      onOpen(item);
                    }}
                    className="w-full rounded-lg border border-border bg-background p-3.5 text-left transition-colors hover:border-primary/40"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold">{item.title}</p>
                      {item.kind && (
                        <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
                          {say(item.kind)}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{item.detail}</p>
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-primary">
                      {done && <Check className="h-3.5 w-3.5" />}
                      {item.meta ? `${item.meta} · ` : ''}
                      {done ? t('needFinder.openAgain') : resolvedOpenLabel}
                    </p>
                  </button>
                );
              })}
            </>
          )}
        </div>
      )}
    </section>
  );
}
