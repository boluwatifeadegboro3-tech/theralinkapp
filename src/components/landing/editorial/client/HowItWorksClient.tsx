import { useTranslation } from 'react-i18next';

const STEPS = [
  {
    num: '01',
    titleKey: 'howItWorksClient.steps.1.title',
    titleFallback: 'Track',
    bodyKey: 'howItWorksClient.steps.1.body',
    bodyFallback: "Whenever it gets loud — two minutes, one tap, and it's out of your head instead of stuck there. No writing required.",
  },
  {
    num: '02',
    titleKey: 'howItWorksClient.steps.2.title',
    titleFallback: 'Manage',
    bodyKey: 'howItWorksClient.steps.2.body',
    bodyFallback:
      "Theralink turns what you just named into a few small steps — sized for the day you're actually having, not the one you planned.",
  },
  {
    num: '03',
    titleKey: 'howItWorksClient.steps.3.title',
    titleFallback: 'Improve',
    bodyKey: 'howItWorksClient.steps.3.body',
    bodyFallback:
      "Patterns you couldn't see from inside any single day. Progress, and finally, words for it. Yours to keep — yours to share only if you choose.",
  },
  {
    num: '04',
    titleKey: 'howItWorksClient.steps.4.title',
    titleFallback: 'Feel better',
    bodyKey: 'howItWorksClient.steps.4.body',
    bodyFallback:
      "Not overnight, and not every day. But steadily, what you're carrying gets easier to hold — some days, lighter altogether.",
  },
];

export function HowItWorksClient() {
  const { t } = useTranslation('landing');
  return (
    <section
      id="how-it-works"
      className="px-6 md:px-12 py-28 md:py-40"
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

        <div className="grid md:grid-cols-4 gap-10 md:gap-12">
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
