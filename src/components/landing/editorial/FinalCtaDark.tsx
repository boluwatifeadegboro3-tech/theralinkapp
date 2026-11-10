import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { tapStyle, tapScaleClass } from '../microInteractions';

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
          className="font-display text-[32px] md:text-[46px] leading-[1.15] mb-5"
          style={{ color: 'var(--ll-cream)' }}
        >
          {t('finalCtaDark.headingLead')}{' '}
          <em>{t('finalCtaDark.headingEmphasis')}</em>
        </h2>
        <p
          className="text-[16px] md:text-[17px] leading-[1.7] max-w-[560px] mx-auto mb-10"
          style={{ color: 'rgba(247,244,239,0.6)' }}
        >
          {t('finalCtaDark.body')}
        </p>
        <Button
          asChild
          className={`h-12 rounded-full px-8 text-[14px] font-medium hover:-translate-y-0.5 transition-all ${tapScaleClass}`}
          style={{ background: 'var(--ll-cream)', color: 'var(--ll-ink)', ...tapStyle }}
        >
          <Link to="/auth?mode=signup">{t('finalCtaDark.cta')}</Link>
        </Button>
        <p className="mt-4 text-[12px]" style={{ color: 'rgba(247,244,239,0.3)' }}>
          {t('finalCtaDark.trustLine')}
        </p>

      </div>
    </section>
  );
}
