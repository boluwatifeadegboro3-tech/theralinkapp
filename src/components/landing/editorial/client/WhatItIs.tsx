import { useTranslation } from 'react-i18next';

const BULLET_KEYS = [
  'daysStopBlurring',
  'noticePatterns',
  'hardMomentsSomewhere',
  'notAlone',
  'startToFeelBetter',
  'supportTapAway',
] as const;

export function WhatItIs() {
  const { t } = useTranslation('landing');
  const bullets = BULLET_KEYS.map((key) => ({
    title: t(`whatItIsSupport.bullets.${key}.title`),
    body: t(`whatItIsSupport.bullets.${key}.body`),
  }));

  return (
    <section
      className="px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-warm-white)' }}
    >
      <div className="max-w-[760px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.18em] uppercase mb-4"
          style={{ color: 'var(--ll-sage)' }}
        >
          {t('whatItIsSupport.eyebrow')}
        </div>
        <h2
          className="font-display text-[32px] md:text-[44px] leading-[1.15] mb-6"
          style={{ color: 'var(--ll-ink)' }}
        >
          {t('whatItIsSupport.headingLead')} <em style={{ color: 'var(--ll-sage)' }}>{t('whatItIsSupport.headingEmphasis')}</em>.
        </h2>
        <p
          className="text-[17px] leading-[1.75] font-light mb-10"
          style={{ color: 'var(--ll-ink-light)' }}
        >
          {t('whatItIsSupport.subheading')}
        </p>

        <ul className="grid gap-x-10 md:grid-cols-2 mb-10 border-t" style={{ borderColor: 'var(--ll-border)' }}>
          {bullets.map((b) => (
            <li key={b.title} className="flex gap-3 border-b py-5" style={{ borderColor: 'var(--ll-border)' }}>
              <span
                className="mt-2 h-1.5 w-1.5 rounded-full shrink-0"
                style={{ background: 'var(--ll-sage)' }}
              />
              <p className="text-[16px] leading-[1.7]" style={{ color: 'var(--ll-ink)' }}>
                <span className="font-medium">{b.title}</span>{' '}
                <span style={{ color: 'var(--ll-ink-light)' }}>. {b.body}</span>
              </p>
            </li>
          ))}
        </ul>

        <div
          className="rounded-[20px] px-7 py-6"
          style={{
            background: 'rgba(74,124,106,0.08)',
            border: '1px solid rgba(74,124,106,0.18)',
          }}
        >
          <p
            className="font-display italic text-[18px] md:text-[20px] leading-[1.55]"
            style={{ color: 'var(--ll-ink)' }}
          >
            {t('whatItIsSupport.quote')}
          </p>
        </div>
      </div>
    </section>
  );
}
