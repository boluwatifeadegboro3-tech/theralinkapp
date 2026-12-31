import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshCw, Send } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { supabase } from '@/integrations/supabase/client';

const cream = 'hsl(var(--card))';
const forest = 'hsl(var(--foreground))';
const taupe = 'hsl(var(--muted-foreground))';
const taupeBorder = 'hsl(var(--card-border))';

/**
 * Daily AI briefing over the founder snapshot, plus a free-text question box.
 * Cached in session storage so opening the dashboard repeatedly in a day does
 * not re-bill a generation.
 */
export function FounderCopilot() {
  const { t } = useTranslation('admin');
  const [briefing, setBriefing] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);

  const cacheKey = `founder-briefing-${new Date().toISOString().slice(0, 10)}`;

  const run = async (force = false) => {
    if (!force) {
      const cached = sessionStorage.getItem(cacheKey);
      if (cached) {
        setBriefing(cached);
        return;
      }
    }
    setLoading(true);
    setError(null);
    const { data, error: fnError } = await supabase.functions.invoke('founder-copilot-briefing', {
      body: {},
    });
    setLoading(false);
    if (fnError) {
      setError(fnError.message);
      return;
    }
    if ((data as any)?.paused) {
      setError((data as any).message);
      return;
    }
    const text = (data as any)?.briefing || '';
    setBriefing(text);
    sessionStorage.setItem(cacheKey, text);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    run();
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, []);

  const ask = async () => {
    const q = question.trim();
    if (!q) return;
    setAsking(true);
    setAnswer(null);
    const { data, error: fnError } = await supabase.functions.invoke('founder-copilot-briefing', {
      body: { question: q },
    });
    setAsking(false);
    if (fnError) {
      setAnswer(t('founderCopilot.couldNotAnswer', { error: fnError.message }));
      return;
    }
    if ((data as any)?.paused) {
      setAnswer((data as any).message);
      return;
    }
    setAnswer((data as any)?.briefing || t('founderCopilot.noAnswerReturned'));
  };

  return (
    <div
      className="rounded-[18px] px-5 py-4 mb-8"
      style={{ background: cream, border: `1px solid ${taupeBorder}` }}
    >
      <div className="flex items-center justify-between gap-4 mb-3">
        <div className="flex items-center gap-2">
          <TheralinkMark className="w-3.5 h-3.5" style={{ color: forest }} />
          <h2 className="text-[14px]" style={{ color: taupe }}>
            {t('founderCopilot.todaysBriefing')}
          </h2>
        </div>
        <button
          onClick={() => run(true)}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[18px] text-[13px]"
          style={{ border: `1px solid ${taupeBorder}`, color: forest }}
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} /> {t('founderCopilot.regenerate')}
        </button>
      </div>

      {error && <p className="text-sm" style={{ color: 'hsl(var(--destructive))' }}>{error}</p>}
      {loading && !briefing && <p className="text-sm" style={{ color: taupe }}>{t('founderCopilot.readingNumbers')}</p>}
      {briefing && (
        <div className="space-y-1.5 text-sm leading-relaxed" style={{ color: forest }}>
          {briefing.split('\n').filter(Boolean).map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      )}

      <div className="mt-4 pt-3" style={{ borderTop: `1px solid ${taupeBorder}` }}>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && ask()}
            placeholder={t('founderCopilot.askPlaceholder')}
            aria-label={t('founderCopilot.askPlaceholder')}
            maxLength={500}
            className="flex-1 px-3 py-2 rounded-[18px] text-sm bg-transparent outline-none"
            style={{ border: `1px solid ${taupeBorder}`, color: forest }}
          />
          <button
            onClick={ask}
            disabled={asking || !question.trim()}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 px-4 py-2 rounded-[18px] text-sm disabled:opacity-50"
            style={{ border: `1px solid ${taupeBorder}`, color: forest }}
          >
            <Send className="w-3.5 h-3.5" /> {asking ? t('founderCopilot.thinking') : t('founderCopilot.ask')}
          </button>
        </div>
        {answer && (
          <div className="mt-3 space-y-1.5 text-sm leading-relaxed" style={{ color: forest }}>
            {answer.split('\n').filter(Boolean).map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
