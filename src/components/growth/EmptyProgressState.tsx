import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const FOREST = 'hsl(var(--forest))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

/**
 * What a brand-new person sees. No fake numbers, no empty charts — just the
 * one thing that starts everything off.
 */
export function EmptyProgressState() {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  return (
    <div className="rounded-2xl p-6 text-center" style={CARD}>
      <p className="font-display font-light text-[22px] leading-snug" style={{ color: INK }}>
        {t('progress.emptyState.title')}
      </p>
      <p className="text-[13.5px] mt-2 leading-relaxed" style={{ color: INK_SOFT }}>
        {t('progress.emptyState.body')}
      </p>
      <button
        type="button"
        onClick={() => navigate('/check-in')}
        className="mt-4 rounded-full px-5 py-2.5 text-[13.5px] font-medium"
        style={{ background: FOREST, color: '#fff' }}
      >
        {t('progress.emptyState.cta')}
      </button>
    </div>
  );
}
