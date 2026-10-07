import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { invokeFn } from '@/lib/invokeFn';

const BORDER = '#e8e3d8';
const MUTED = 'hsl(var(--ink-muted))';
const ACCENT = 'hsl(var(--sage))';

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
    <div
      aria-live="polite"
      style={{
        marginTop: 16,
        border: `1px solid ${BORDER}`,
        background: 'hsl(var(--card))',
        borderRadius: 12,
        padding: '12px 14px',
      }}
    >
      <p
        style={{
          margin: 0,
          fontSize: 11,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: MUTED,
        }}
      >
        {t('theraWritingSuggestion.theraSuggests')}
      </p>
      {loading && !question ? (
        <p style={{ margin: '6px 0 0', fontSize: 14, color: MUTED }}>{t('theraWritingSuggestion.readingWhatYouWrote')}</p>
      ) : (
        <button
          type="button"
          onClick={() => {
            if (!question) return;
            onPick(question);
            setUsed((u) => [...u, question]);
            setQuestion(null);
          }}
          style={{
            marginTop: 6,
            textAlign: 'left',
            background: 'transparent',
            border: 'none',
            padding: 0,
            fontSize: 15,
            lineHeight: 1.5,
            color: ACCENT,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          {question}
        </button>
      )}
    </div>
  );
}
