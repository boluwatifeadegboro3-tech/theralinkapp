import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { invokeFn } from '@/lib/invokeFn';

/**
 * Content-aware "Thera suggests" line. Once the user has written a real
 * paragraph and paused, Thera reads what is actually on the page and offers one
 * deeper question they can tap to continue writing.
 */
export function TheraWritingSuggestion({
  text,
  onPick,
}: {
  text: string;
  onPick: (prompt: string) => void;
}) {
  const { t, i18n } = useTranslation('dashboard');
  const [question, setQuestion] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [used, setUsed] = useState<string[]>([]);
  const lastAsked = useRef('');

  useEffect(() => {
    const trimmed = text.trim();
    if (trimmed.length < 120) return;
    // Only re-ask after another meaningful chunk of writing.
    if (lastAsked.current && trimmed.length - lastAsked.current.length < 180) return;

    const timer = setTimeout(async () => {
      lastAsked.current = trimmed;
      setLoading(true);
      const { data } = await invokeFn<{ question?: string }>('generate-reflection-prompts', {
        stage: 'followup',
        q1: t('theraWritingSuggestion.openingQuestion'),
        a1: trimmed.slice(-3000),
        language: i18n.language,
      });
      setLoading(false);
      const q = data?.question?.trim();
      if (q && !used.includes(q)) setQuestion(q);
    }, 2500);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  if (!loading && !question) return null;

  return (
    <div aria-live="polite" className="mt-4 rounded-2xl border border-card-border bg-card px-4 py-3">
      <p className="text-[14px] text-muted-foreground">{t('theraWritingSuggestion.theraSuggests')}</p>
      {loading && !question ? (
        <p className="mt-1 text-[16px] text-muted-foreground">{t('theraWritingSuggestion.readingWhatYouWrote')}</p>
      ) : (
        <button
          type="button"
          onClick={() => {
            if (!question) return;
            onPick(question);
            setUsed((u) => [...u, question]);
            setQuestion(null);
          }}
          className="min-h-11 w-full rounded text-start text-[16px] leading-snug text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {question}
        </button>
      )}
    </div>
  );
}
