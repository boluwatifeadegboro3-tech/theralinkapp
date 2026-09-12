import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { WinItem } from '@/hooks/useJourneyData';

const INK = 'hsl(var(--ink))';
const MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

/** Things that actually happened, phrased as the person's own doing. */
export function WinsCard({ wins }: { wins: WinItem[] }) {
  const { t } = useTranslation('dashboard');
  if (wins.length === 0) return null;
  return (
    <div className="rounded-2xl p-5" style={CARD}>
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
        {t('progress.wins.title')}
      </p>
      <ul className="mt-3 space-y-2.5">
        {wins.slice(0, 6).map((w) => (
          <li key={w.id} className="flex items-start gap-2.5">
            <span
              className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
              style={{ background: '#e2f0e8' }}
            >
              <Check className="h-3 w-3" style={{ color: FOREST }} />
            </span>
            <span className="text-[13.5px] leading-snug" style={{ color: INK }}>
              {w.text}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
