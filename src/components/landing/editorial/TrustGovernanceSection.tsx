import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const ITEM_META = [
  { key: 'evidenceInformed', to: '/clinical-evidence' },
  { key: 'aiAssists', to: '/ai-transparency' },
  { key: 'security', to: '/security-privacy' },
] as const;

export function TrustGovernanceSection() {
  const { t } = useTranslation('landing');
  const items = ITEM_META.map((m) => ({
    title: t(`trustGovernance.items.${m.key}.title`),
    body: t(`trustGovernance.items.${m.key}.body`),
    to: m.to,
    cta: t(`trustGovernance.items.${m.key}.cta`),
  }));
  return (
    <section
      className="px-6 md:px-12 py-24 md:py-36"
      style={{ background: 'var(--ll-cream)' }}
    >
      <div className="max-w-[1000px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.18em] uppercase mb-4"
          style={{ color: 'var(--ll-sage)' }}
        >
          {t('trustGovernance.eyebrow')}
        </div>
        <h2
          className="font-display text-[30px] md:text-[44px] leading-[1.15] mb-10 max-w-[640px]"
          style={{ color: 'var(--ll-ink)' }}
        >
          {t('trustGovernance.headingLead')} <em style={{ color: 'var(--ll-sage)' }}>{t('trustGovernance.headingEmphasis')}</em>
        </h2>

        <div className="grid md:grid-cols-3 gap-8 md:gap-10">
          {items.map((it) => (
            <div key={it.title} className="pt-6" style={{ borderTop: '1px solid var(--ll-border)' }}>
              <h3 className="text-[16px] font-medium mb-3" style={{ color: 'var(--ll-ink)' }}>
                {it.title}
              </h3>
              <p className="text-[15px] leading-[1.7] mb-4" style={{ color: 'var(--ll-ink-light)' }}>
                {it.body}
              </p>
              <Link
                to={it.to}
                className="text-[14px] underline underline-offset-4"
                style={{ color: 'var(--ll-sage)' }}
              >
                {it.cta}
              </Link>
            </div>
          ))}
        </div>

        <p className="text-[13px] leading-[1.7] mt-10" style={{ color: 'var(--ll-ink-light)' }}>
          {t('trustGovernance.disclaimer')}{' '}
          <Link to="/trust" className="underline underline-offset-4" style={{ color: 'var(--ll-sage)' }}>
            {t('trustGovernance.visitTrustCentre')}
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
