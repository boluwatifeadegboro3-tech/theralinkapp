import { useTranslation } from 'react-i18next';

const STEPS = [
  {
    num: '01',
    titleKey: 'howItWorksClient.steps.1.title',
    titleFallback: 'Check in when you need to',
    bodyKey: 'howItWorksClient.steps.1.body',
    bodyFallback: 'Two-minute mood and feeling check ins, whenever something comes up.',
  },
  {
    num: '02',
    titleKey: 'howItWorksClient.steps.2.title',
    titleFallback: 'Reflect in your own words',
    bodyKey: 'howItWorksClient.steps.2.body',
    bodyFallback: "A private space to put down what's hard, what's helped, what you noticed.",
  },
  {
    num: '03',
    titleKey: 'howItWorksClient.steps.3.title',
    titleFallback: 'Carry it into your next session',
    bodyKey: 'howItWorksClient.steps.3.body',
    bodyFallback:
      "If you have a therapist on Theralink, what you share gives them gentle context. If not, it's still yours to keep.",
  },
];

export function HowItWorksClient() {
  const { t } = useTranslation('landing');
  return (
    <section
      id="how-it-works"
      className="px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-cream)' }}
    >
      <div className="max-w-[1100px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.12em] uppercase mb-4"
          style={{ color: 'var(--ll-sage)' }}
        >
          {t('howItWorksClient.eyebrow', 'How it works')}
        </div>
        <h2
          className="font-display text-[34px] md:text-[48px] leading-[1.15] mb-14 max-w-[640px]"
          style={{ color: 'var(--ll-ink)' }}
        >
          {t('howItWorksClient.headline', 'Small steps, on the days you need them.')}
        </h2>

        <div className="grid md:grid-cols-3 gap-10 md:gap-12">
          {STEPS.map((s) => (
            <div
              key={s.num}
              className="pt-7"
              style={{ borderTop: '1px solid var(--ll-border)' }}
            >
              <div
                className="font-display text-[42px] font-light leading-none mb-3"
                style={{ color: 'var(--ll-sage)' }}
              >
                {s.num}
              </div>
              <div
                className="text-[18px] font-medium mb-2.5"
                style={{ color: 'var(--ll-ink)' }}
              >
                {t(s.titleKey, s.titleFallback)}
              </div>
              <p
                className="text-[15px] leading-[1.7] font-light"
                style={{ color: 'var(--ll-ink-light)' }}
              >
                {t(s.bodyKey, s.bodyFallback)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
