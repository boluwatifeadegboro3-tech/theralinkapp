import { PenLine, LineChart, ClipboardList, Sprout, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const FEATURE_ICONS = [PenLine, LineChart, ClipboardList, Sprout, Search];
const FEATURE_KEYS = ['keepWorking', 'walkInKnowing', 'fewerAdminHours', 'fewerClientsDrift', 'newClientsFindYou'] as const;

export function FeaturesGrid() {
  const { t } = useTranslation('landing');
  const features = FEATURE_KEYS.map((key, i) => ({
    Icon: FEATURE_ICONS[i],
    title: t(`featuresGrid.items.${key}.title`),
    body: t(`featuresGrid.items.${key}.body`),
  }));

  return (
    <section
      id="features"
      className="px-6 md:px-12 py-24 md:py-36"
      style={{ background: 'var(--ll-cream)' }}
    >
      <div className="max-w-[1200px] mx-auto">
        <h2
          className="font-display text-[30px] md:text-[44px] leading-[1.15] mb-5"
          style={{ color: 'var(--ll-ink)' }}
        >
          {t('featuresGrid.headingLead')} <em style={{ color: 'var(--ll-sage)' }}>{t('featuresGrid.headingEmphasis')}</em>
        </h2>
        <p
          className="text-[16px] leading-[1.75] font-light max-w-[680px] mb-12"
          style={{ color: 'var(--ll-ink-light)' }}
        >
          {t('featuresGrid.subheading')}
        </p>


        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-[20px] p-8 transition-all duration-200 hover:-translate-y-1"
              style={{
                background: 'var(--ll-warm-white)',
                border: '1.5px solid var(--ll-border)',
              }}
            >
              <div
                className="w-11 h-11 rounded-[12px] flex items-center justify-center mb-4"
                style={{ background: 'var(--ll-sage-light)' }}
              >
                <f.Icon className="h-5 w-5" strokeWidth={1.6} style={{ color: 'var(--ll-sage)' }} />
              </div>

              <h4 className="text-[16px] font-semibold mb-2.5 leading-snug" style={{ color: 'var(--ll-ink)' }}>
                {f.title}
              </h4>
              <p className="text-[14px] leading-[1.7]" style={{ color: 'var(--ll-ink-light)' }}>
                {f.body}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
