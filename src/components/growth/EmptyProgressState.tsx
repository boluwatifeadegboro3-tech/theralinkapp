import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';

/**
 * What a brand-new person sees. No fake numbers, no empty charts — just the
 * one thing that starts everything off.
 *
 * Deliberately not built on the shared EmptyState: that component is a
 * small, bare "nothing here yet" line meant to sit inside a container a
 * caller already provides (a Card, a tab panel). This is the opposite — the
 * one and only thing on a brand-new person's Progress page, so it needs to
 * supply its own card shape (now via the shared Card, not a hand-rolled
 * style object) and a bigger, welcoming display-font headline that matches
 * other first-run moments, not EmptyState's smaller list-row tone. Its CTA
 * is also the single primary action on the page, so it stays a solid
 * (default-variant) Button rather than EmptyState's always-outline one.
 */
export function EmptyProgressState() {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  return (
    <Card>
      <CardContent className="p-6 text-center">
        <p className="font-display font-light text-[22px] leading-snug" style={{ color: INK }}>
          {t('progress.emptyState.title')}
        </p>
        <p className="text-[13.5px] mt-2 leading-relaxed" style={{ color: INK_SOFT }}>
          {t('progress.emptyState.body')}
        </p>
        <Button onClick={() => navigate('/check-in')} className="mt-4">
          {t('progress.emptyState.cta')}
        </Button>
      </CardContent>
    </Card>
  );
}
