import { useTranslation } from 'react-i18next';

const STEPS = [
  {
    num: '01',
    titleKey: 'howItWorksClient.steps.1.title',
    titleFallback: 'Check in when you need to',
    bodyKey: 'howItWorksClient.steps.1.body',
    bodyFallback: 'A two-minute check in whenever something comes up. No writing required.',
  },
  {
    num: '02',
    titleKey: 'howItWorksClient.steps.2.title',
    titleFallback: 'Get a plan for today',
    bodyKey: 'howItWorksClient.steps.2.body',
    bodyFallback:
      "Theralink turns what you're carrying into a few small, doable steps for the day you're actually having.",
  },
  {
    num: '03',
    titleKey: 'howItWorksClient.steps.3.title',
    titleFallback: "See what's changing",
    bodyKey: 'howItWorksClient.steps.3.body',
    bodyFallback:
      'Patterns, progress and words for it. Yours to keep, and yours to share with anyone you choose.',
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
