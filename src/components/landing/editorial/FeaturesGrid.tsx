import { useTranslation } from 'react-i18next';

const FEATURES = [
  {
    icon: '📋',
    titleKey: 'features.items.1.title',
    titleFallback: 'Session Digest',
    bodyKey: 'features.items.1.body',
    bodyFallback:
      'An automatic pre-session summary of every client check-in since your last appointment. Walk in briefed, not catching up.',
  },
  {
    icon: '📈',
    titleKey: 'features.items.2.title',
    titleFallback: 'Mood & Stress Tracking',
    bodyKey: 'features.items.2.body',
    bodyFallback:
      'Visual trends over time showing how your clients are really doing — not just what they remember to mention in the room.',
  },
  {
    icon: '✏️',
    titleKey: 'features.items.3.title',
    titleFallback: 'Session Notes',
    bodyKey: 'features.items.3.body',
    bodyFallback:
      "Structured, organised notes that don't pile up. Everything linked to the right client and session, always findable.",
  },
  {
    icon: '🔔',
    titleKey: 'features.items.4.title',
    titleFallback: 'Alerts',
    bodyKey: 'features.items.4.body',
    bodyFallback:
      'Get notified when a client flags high stress or declining mood — so you can respond with context, not react in the dark.',
  },
  {
    icon: '🔒',
    titleKey: 'features.items.5.title',
    titleFallback: 'Private & Secure',
    bodyKey: 'features.items.5.body',
    bodyFallback:
      'Built with privacy at the core. Client data is confidential, encrypted, and never shared. Designed to meet UK GDPR standards.',
  },
  {
    icon: '📁',
    titleKey: 'features.items.6.title',
    titleFallback: 'Progress Records',
    bodyKey: 'features.items.6.body',
    bodyFallback:
      'Timestamped, exportable records of client progress over time. Useful for reviews, referrals, and insurance documentation.',
  },
];

export function FeaturesGrid() {
  const { t } = useTranslation('landing');

  return (
    <section
      id="features"
      className="px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-cream)' }}
    >
      <div className="max-w-[1200px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.12em] uppercase mb-4"
          style={{ color: 'var(--ll-sage)' }}
        >
          {t('features.editorialEyebrow', 'Everything in one place')}
        </div>
        <h2
          className="font-display text-[36px] md:text-[52px] leading-[1.15] mb-14"
          style={{ color: 'var(--ll-ink)' }}
        >
          {t('features.editorialHeadlineA', 'The tools therapists')}
          <br />
          {t('features.editorialHeadlineB', 'actually need')}
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div
              key={f.titleFallback}
              className="rounded-[20px] p-8 transition-all duration-200 hover:-translate-y-1"
              style={{
                background: 'var(--ll-warm-white)',
                border: '1.5px solid var(--ll-border)',
              }}
            >
              <div
                className="w-11 h-11 rounded-[12px] flex items-center justify-center text-[20px] mb-4"
                style={{ background: 'var(--ll-sage-light)' }}
              >
                {f.icon}
              </div>
              <h4 className="text-[16px] font-semibold mb-2.5" style={{ color: 'var(--ll-ink)' }}>
                {t(f.titleKey, f.titleFallback)}
              </h4>
              <p className="text-[14px] leading-[1.7]" style={{ color: 'var(--ll-ink-light)' }}>
                {t(f.bodyKey, f.bodyFallback)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
