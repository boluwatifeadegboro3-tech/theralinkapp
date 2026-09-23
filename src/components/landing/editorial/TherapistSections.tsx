import { useTranslation } from 'react-i18next';

const EXISTING_BENEFIT_KEYS = ['reflectionsJournaling', 'aiSupportedCare', 'sessionPrep', 'lessAdmin', 'moreInformedSessions'] as const;

const CONTROL_ITEM_KEYS = ['countries', 'therapyMode', 'availability', 'fees'] as const;

const STEP_KEYS = ['createProfile', 'inviteClients', 'receiveUpdates', 'beDiscovered', 'deliverCare'] as const;

function Tick() {
  return (
    <span
      className="flex-shrink-0 w-[18px] h-[18px] rounded-full flex items-center justify-center mt-[3px]"
      style={{ background: 'var(--ll-sage-light)' }}
      aria-hidden="true"
    >
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        <path
          d="M2 5l2.5 2.5L8 3"
          stroke="hsl(var(--sage))"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function ExistingClientsSection() {
  const { t } = useTranslation('landing');
  const benefits = EXISTING_BENEFIT_KEYS.map((key) => t(`existingClientsSection.benefits.${key}`));
  return (
    <section
      className="px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-warm-white)' }}
    >
      <div className="max-w-[860px] mx-auto">
        <h2
          className="font-display text-[30px] md:text-[44px] leading-[1.15] mb-5"
          style={{ color: 'var(--ll-ink)' }}
        >
          {t('existingClientsSection.headingLead')} <em style={{ color: 'var(--ll-sage)' }}>{t('existingClientsSection.headingEmphasis')}</em>
        </h2>
        <p className="text-[16px] leading-[1.75] mb-4" style={{ color: 'var(--ll-ink-light)' }}>
          {t('existingClientsSection.body1')}
        </p>
        <p className="text-[16px] leading-[1.75] mb-8" style={{ color: 'var(--ll-ink-light)' }}>
          {t('existingClientsSection.body2')}
        </p>
        <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
          {benefits.map((b) => (
            <li
              key={b}
              className="flex items-start gap-3 text-[15px] leading-[1.6]"
              style={{ color: 'var(--ll-ink)' }}
            >
              <Tick />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function DiscoverabilitySection() {
  const { t } = useTranslation('landing');
  const controlItems = CONTROL_ITEM_KEYS.map((key) => t(`discoverabilitySection.controlItems.${key}`));
  return (
    <section
      className="px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-cream)' }}
    >
      <div className="max-w-[860px] mx-auto">
        <h2
          className="font-display text-[30px] md:text-[44px] leading-[1.15] mb-5"
          style={{ color: 'var(--ll-ink)' }}
        >
          {t('discoverabilitySection.headingLead')} <em style={{ color: 'var(--ll-sage)' }}>{t('discoverabilitySection.headingEmphasis')}</em>
        </h2>
        <p className="text-[16px] leading-[1.75] mb-7" style={{ color: 'var(--ll-ink-light)' }}>
          {t('discoverabilitySection.body')}
        </p>
        <p className="text-[14px] font-medium mb-4" style={{ color: 'var(--ll-ink)' }}>
          {t('discoverabilitySection.controlLead')}
        </p>
        <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3 mb-7">
          {controlItems.map((c) => (
            <li
              key={c}
              className="flex items-start gap-3 text-[15px] leading-[1.6]"
              style={{ color: 'var(--ll-ink)' }}
            >
              <Tick />
              <span>{c}</span>
            </li>
          ))}
        </ul>
        <p className="text-[16px] leading-[1.75]" style={{ color: 'var(--ll-ink-light)' }}>
          {t('discoverabilitySection.closing')}
        </p>
      </div>
    </section>
  );
}

export function TherapistHowItWorks() {
  const { t } = useTranslation('landing');
  const steps = STEP_KEYS.map((key) => t(`therapistHowItWorksSection.steps.${key}`));
  return (
    <section
      id="how-it-works"
      className="px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-warm-white)' }}
    >
      <div className="max-w-[860px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.18em] uppercase mb-4"
          style={{ color: 'var(--ll-sage)' }}
        >
          {t('therapistHowItWorksSection.eyebrow')}
        </div>
        <h2
          className="font-display text-[30px] md:text-[44px] leading-[1.15] mb-10"
          style={{ color: 'var(--ll-ink)' }}
        >
          {t('therapistHowItWorksSection.headingLead')} <em style={{ color: 'var(--ll-sage)' }}>{t('therapistHowItWorksSection.headingEmphasis')}</em>
        </h2>
        <ol className="flex flex-col">
          {steps.map((s, i) => (
            <li
              key={s}
              className="flex items-start gap-4 py-4"
              style={{ borderTop: i === 0 ? 'none' : '1px solid var(--ll-border)' }}
            >
              <span
                className="font-display text-[20px] leading-none pt-0.5 w-6 flex-shrink-0"
                style={{ color: 'var(--ll-sage)' }}
              >
                {i + 1}
              </span>
              <span className="text-[16px] leading-[1.6]" style={{ color: 'var(--ll-ink)' }}>
                {s}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function InternationalBand() {
  const { t } = useTranslation('landing');
  return (
    <section
      className="px-6 md:px-12 py-20 md:py-24 text-center"
      style={{ background: 'var(--ll-sage)' }}
    >
      <div className="max-w-[720px] mx-auto">
        <h2
          className="font-display text-[26px] md:text-[38px] leading-[1.2] mb-4"
          style={{ color: '#fff' }}
        >
          {t('internationalBand.heading')}
        </h2>
        <p className="text-[16px] leading-[1.7]" style={{ color: 'rgba(255,255,255,0.85)' }}>
          {t('internationalBand.body')}
        </p>
      </div>
    </section>
  );
}
