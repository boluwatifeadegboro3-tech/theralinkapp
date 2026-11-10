import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { duration, easeCalm } from '@/lib/motion';
import type { Client } from './types';

interface CaseloadHealthProps {
  clients: Client[];
}

export function CaseloadHealth({ clients }: CaseloadHealthProps) {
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
      { label: t('caseloadHealth.active'), count: active, color: 'bg-primary' },
      { label: t('caseloadHealth.improving'), count: improving, color: 'bg-green-500' },
      { label: t('caseloadHealth.atRisk'), count: atRisk, color: 'bg-destructive' },
      { label: t('caseloadHealth.disengaged'), count: disengaged, color: 'bg-amber-500' },
    ];
  }, [clients, t]);

  const total = clients.length || 1;

  return (
    <div className="rounded-2xl border bg-card p-5 space-y-4">
      <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Activity className="h-4 w-4 text-primary" />
        {t('caseloadHealth.heading')}
      </h2>

      {/* Bar */}
      <div className="flex h-2.5 rounded-full overflow-hidden bg-muted">
        {buckets.map(b => b.count > 0 && (
          <motion.div
            key={b.label}
            className={b.color}
            initial={false}
            animate={{ width: `${(b.count / total) * 100}%` }}
            transition={reduceMotion ? { duration: 0 } : { duration: duration.slow, ease: easeCalm }}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-2">
        {buckets.map(b => (
          <div key={b.label} className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${b.color} shrink-0`} />
            <span className="text-xs text-muted-foreground">{b.label}</span>
            <span className="text-xs font-bold text-foreground ml-auto">{b.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
