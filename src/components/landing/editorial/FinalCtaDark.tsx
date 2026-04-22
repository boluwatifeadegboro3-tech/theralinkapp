import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function FinalCtaDark() {
  const { t } = useTranslation('landing');
  return (
    <section
      className="ll-dark relative overflow-hidden px-6 md:px-12 py-24 md:py-32 text-center"
      style={{ background: 'var(--ll-ink)' }}
    >
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[400px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse, rgba(74,124,106,0.2) 0%, transparent 70%)',
        }}
      />
      <div className="relative max-w-[720px] mx-auto">
        <h2
          className="font-display text-[36px] md:text-[52px] leading-[1.15] mb-4"
          style={{ color: 'var(--ll-cream)' }}
        >
          {t('finalCta.editorialHeadlineA', 'Ready to strengthen')}
          <br />
          <em>{t('finalCta.editorialHeadlineB', 'therapy between sessions?')}</em>
        </h2>
        <p
          className="text-[16px] md:text-[17px] leading-[1.7] max-w-[480px] mx-auto mb-10"
          style={{ color: 'rgba(247,244,239,0.55)' }}
        >
          {t(
            'finalCta.editorialSub',
            'Join therapists across the UK using Theralink to support clients between sessions.',
          )}
        </p>
        <Button
          asChild
          className="h-12 rounded-full px-8 text-[14px] font-medium hover:-translate-y-0.5 transition-all"
          style={{ background: 'var(--ll-cream)', color: 'var(--ll-ink)' }}
        >
          <Link to="/auth">
            {t('finalCta.editorialCtaPrimary', 'Start using Theralink →')}
          </Link>
        </Button>
        <p className="mt-4 text-[12px]" style={{ color: 'rgba(247,244,239,0.3)' }}>
          {t(
            'finalCta.editorialTrust',
            'Free to start · No credit card · UK-based platform',
          )}
        </p>
      </div>
    </section>
  );
}
