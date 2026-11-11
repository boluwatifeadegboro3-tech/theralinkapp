import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { duration, easeCalm } from '@/lib/motion';
import type { Client } from './types';

interface CaseloadHealthProps {
  clients: Client[];
  /** Navigates to the disengaged clients, pre-filtered. Omit to render the bucket as display-only. */
  onDisengagedClick?: () => void;
}

export function CaseloadHealth({ clients, onDisengagedClick }: CaseloadHealthProps) {
  const { t } = useTranslation('therapist');
  const reduceMotion = useReducedMotion();
  const buckets = useMemo(() => {
    let active = 0, improving = 0, atRisk = 0, disengaged = 0;
    for (const c of clients) {
      if (c.hasRiskFlag || c.moodTrend === 'down') atRisk++;
      else if (c.engagementLevel === 'low') disengaged++;
      else if (c.moodTrend === 'up') improving++;
      else active++;
    }
    return [
      { key: 'active', label: t('caseloadHealth.active'), count: active, color: 'bg-primary', onClick: undefined as (() => void) | undefined },
      { key: 'improving', label: t('caseloadHealth.improving'), count: improving, color: 'bg-green-500', onClick: undefined as (() => void) | undefined },
      { key: 'atRisk', label: t('caseloadHealth.atRisk'), count: atRisk, color: 'bg-destructive', onClick: undefined as (() => void) | undefined },
      {
        key: 'disengaged',
        label: t('caseloadHealth.disengaged'),
        count: disengaged,
        color: 'bg-amber-500',
        onClick: onDisengagedClick,
      },
    ];
  }, [clients, t, onDisengagedClick]);

  const total = clients.length || 1;

  return (
    <div className="rounded-2xl border bg-card p-5 space-y-4">
      <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Activity className="h-4 w-4 text-primary" />
        {t('caseloadHealth.heading')}
      </h2>

      {/* Bar. The disengaged segment is also a button when onDisengagedClick is
          given, mirroring the larger legend entry below it — both drive the
          same navigation, so the segment stays clickable without being the
          only way to trigger it (it's well under the 24x24 CSS px target
          size WCAG 2.2 AA otherwise asks for). */}
      <div className="flex h-2.5 rounded-full overflow-hidden bg-muted">
        {buckets.map(b => b.count > 0 && (
          b.onClick ? (
            <motion.button
              key={b.key}
              type="button"
              onClick={b.onClick}
              aria-label={t('caseloadHealth.viewDisengagedAria', { count: b.count })}
              className={`${b.color} cursor-pointer hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring`}
              initial={false}
              animate={{ width: `${(b.count / total) * 100}%` }}
              transition={reduceMotion ? { duration: 0 } : { duration: duration.slow, ease: easeCalm }}
            />
          ) : (
            <motion.div
              key={b.key}
              className={b.color}
              initial={false}
              animate={{ width: `${(b.count / total) * 100}%` }}
              transition={reduceMotion ? { duration: 0 } : { duration: duration.slow, ease: easeCalm }}
            />
          )
        ))}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-2">
        {buckets.map(b => {
          const content = (
            <>
              <span className={`w-2.5 h-2.5 rounded-full ${b.color} shrink-0`} />
              <span className="text-xs text-muted-foreground">{b.label}</span>
              <span className="text-xs font-bold text-foreground ml-auto">{b.count}</span>
            </>
          );
          return b.onClick ? (
            <button
              key={b.key}
              type="button"
              onClick={b.onClick}
              className="flex items-center gap-2 -m-1 p-1 rounded-lg hover:bg-muted/60 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
              aria-label={t('caseloadHealth.viewDisengagedAria', { count: b.count })}
            >
              {content}
            </button>
          ) : (
            <div key={b.key} className="flex items-center gap-2">
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
