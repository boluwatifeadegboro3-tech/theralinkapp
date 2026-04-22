import { useTranslation } from 'react-i18next';

export function WhatItIs() {
  const { t } = useTranslation('landing');
  return (
    <section
      className="px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-warm-white)' }}
    >
      <div className="max-w-[760px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.12em] uppercase mb-4"
          style={{ color: 'var(--ll-sage)' }}
        >
          {t('whatItIs.eyebrow', 'What Theralink is')}
        </div>
        <h2
          className="font-display text-[34px] md:text-[48px] leading-[1.15] mb-10"
          style={{ color: 'var(--ll-ink)' }}
        >
          {t('whatItIs.headline', 'A quiet companion between sessions.')}
        </h2>
        <div className="space-y-6 text-[17px] leading-[1.75] font-light" style={{ color: 'var(--ll-ink-light)' }}>
          <p>
            {t(
              'whatItIs.body1',
              "Theralink is a small, calm space to check in with yourself — when something's heavy, when you've noticed a shift, or just when you need a moment to land.",
            )}
          </p>
          <p>
            {t(
              'whatItIs.body2',
              "It isn't a crisis service, and it isn't a replacement for therapy. It's the bit in between — the Thursday night, the long weekend, the gap before your next appointment.",
            )}
          </p>
          <p>
            {t(
              'whatItIs.body3',
              'It works whether or not you have a therapist on Theralink. If you do, what you write can give them gentle context. If you don’t, it’s simply yours — a private place to put things down.',
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
