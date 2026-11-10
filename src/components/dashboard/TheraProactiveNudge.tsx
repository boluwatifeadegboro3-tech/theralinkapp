import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useSpiralRisk } from '@/hooks/useSpiralRisk';
import { riseIn } from '@/lib/motion';
import { Button } from '@/components/ui/button';

/**
 * Thera-initiated, soft proactive nudge. Surfaces only when the predictor
 * sees enough signal (watch/elevated). Dismissible for 12h, no alarm tone.
 */
export function TheraProactiveNudge() {
  const { t } = useTranslation('dashboard');
  const { signal, loading } = useSpiralRisk();
  const [dismissed, setDismissed] = useState(false);

  // Hidden once used or dismissed, until the pattern itself changes or
  // three days pass. Opening the suggestion counts as using it. Built from
  // stable reason keys, not the translated display text (which would
  // invalidate the signature on a language switch) - and specifically
  // excludes 'harderWindow', which is derived from the current hour/day and
  // would otherwise make the signature change (and the card reappear)
  // across a day boundary even though nothing about the user's actual
  // pattern changed.
  const stableReasonKeys = signal ? signal.reasonKeys.filter((k) => k !== 'harderWindow').sort() : [];
  const signature = signal ? `${signal.level}|${stableReasonKeys.join(',')}` : '';
  useEffect(() => {
    if (!signal?.suggestion) return;
    try {
      const raw = localStorage.getItem('thera_proactive_used');
      if (raw) {
        const { sig, at } = JSON.parse(raw) as { sig: string; at: number };
        // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with localStorage, an external store, not derivable from render
        if (sig === signature && Date.now() - at < 3 * 24 * 60 * 60 * 1000) setDismissed(true);
      }
    } catch { /* ignore */ }
  }, [signal, signature]);

  if (loading || !signal?.suggestion || dismissed) return null;

  const dismiss = () => {
    try { localStorage.setItem('thera_proactive_used', JSON.stringify({ sig: signature, at: Date.now() })); } catch { /* ignore */ }
    setDismissed(true);
  };

  const isElevated = signal.level === 'elevated';
  const accent = isElevated ? 'hsl(var(--sage))' : '#7a9b8c';

  return (
    <motion.div
      initial={riseIn.initial}
      animate={riseIn.animate}
      transition={riseIn.transition}
      className="relative rounded-2xl px-4 py-3.5 pr-9 text-sm bg-card"
      style={{ borderLeft: `3px solid ${accent}`, border: '1px solid hsl(var(--sage) / 0.18)', borderLeftWidth: 3, borderLeftColor: accent }}
    >
      <p className="eyebrow mb-1" style={{ color: accent }}>{t('theraProactiveNudge.eyebrow')}</p>
      <p className="font-medium text-foreground mb-0.5">{signal.suggestion.title}</p>
      <p className="text-muted-foreground mb-2.5 leading-relaxed">{signal.suggestion.body}</p>
      <Link
        to={signal.suggestion.to}
        onClick={dismiss}
        className="inline-flex items-center gap-1 text-sm font-medium"
        style={{ color: accent }}
      >
        {signal.suggestion.cta} ›
      </Link>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={dismiss}
        aria-label={t('theraProactiveNudge.dismissAriaLabel')}
        className="absolute top-2.5 right-2.5 h-6 w-6 rounded-md"
      >
        <X className="h-3.5 w-3.5" />
      </Button>
    </motion.div>
  );
}
