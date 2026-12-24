import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSay } from '@/i18n/plain';

const ITEMS = [
  {
    key: '1',
    fallback: 'Encrypted and UK-hosted. Available to clients and therapists internationally.',
  },
  {
    key: '2',
    fallback: 'You choose what. If anything. To share with a therapist.',
  },
  {
    key: '3',
    fallback: 'Delete anything, anytime. Including your whole account.',
  },
];

export function PrivacySection() {
  const say = useSay();
  const { t } = useTranslation('landing');
  return (
    <section
      className="ll-dark px-6 md:px-12 py-20 md:py-28"
      style={{ background: 'var(--ll-ink)', color: 'var(--ll-cream)' }}
    >
      <div className="max-w-[1000px] mx-auto">
        <div
          className="text-[11px] font-medium tracking-[0.12em] uppercase mb-4"
          style={{ color: 'var(--ll-gold)' }}
        >
          {t('privacy.eyebrow', 'Private by design')}
        </div>
        <h2
          className="font-display text-[36px] md:text-[52px] leading-[1.1] mb-12 max-w-[640px]"
          style={{ color: 'var(--ll-cream)' }}
        >
          {t('privacy.headlineA', 'What you write')}
          <br />
          <em>{t('privacy.headlineB', 'stays yours.')}</em>
        </h2>

        <div className="grid md:grid-cols-3 gap-8 md:gap-10">
          {ITEMS.map((it, i) => (
            <div
              key={it.key}
              className="pt-6"
              style={{ borderTop: '1px solid rgba(255,255,255,0.12)' }}
            >
              <div
                className="font-display text-[28px] font-light leading-none mb-4"
                style={{ color: 'var(--ll-gold)' }}
              >
                0{i + 1}
              </div>
              <p
                className="text-[15px] leading-[1.7]"
                style={{ color: 'rgba(247,244,239,0.7)' }}
              >
                {t(`privacy.items.${it.key}`, it.fallback)}
              </p>
            </div>
          ))}
        </div>

        <p className="text-[14px] leading-[1.7] mt-12" style={{ color: 'rgba(247,244,239,0.7)' }}>
          Want the detail? Read exactly how your data is stored, how AI is used, and what we never
          do with what you write.{' '}
          <Link
            to="/trust"
            className="underline underline-offset-4"
            style={{ color: 'var(--ll-gold)' }}
          >
            {say('Visit the Trust Centre')}
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
