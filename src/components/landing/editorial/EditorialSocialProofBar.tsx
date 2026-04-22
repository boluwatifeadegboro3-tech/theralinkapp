import { useTranslation } from 'react-i18next';
import { EARLY_ACCESS_DISPLAY_COUNT } from '@/config/landing';

const AVATARS = [
  { initials: 'SR', bg: 'var(--ll-sage)' },
  { initials: 'AT', bg: 'var(--ll-rust)' },
  { initials: 'JP', bg: 'var(--ll-gold)' },
  { initials: 'KM', bg: 'var(--ll-ink)' },
];

export function EditorialSocialProofBar() {
  const { t } = useTranslation('landing');

  return (
    <div
      className="px-6 md:px-12 py-5 flex items-center justify-center gap-6 md:gap-12 flex-wrap"
      style={{
        background: 'var(--ll-warm-white)',
        borderTop: '1px solid var(--ll-border)',
        borderBottom: '1px solid var(--ll-border)',
      }}
    >
      <div className="flex items-center gap-2.5 text-[13px]" style={{ color: 'var(--ll-ink-light)' }}>
        <div className="flex">
          {AVATARS.map((a, i) => (
            <div
              key={a.initials}
              className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold text-white"
              style={{
                background: a.bg,
                border: '2px solid var(--ll-warm-white)',
                marginLeft: i === 0 ? 0 : -6,
              }}
            >
              {a.initials}
            </div>
          ))}
        </div>
        <span>
          {t('socialBar.counter', '{{count}} therapists on the early access list', {
            count: EARLY_ACCESS_DISPLAY_COUNT,
          })}
        </span>
      </div>

      <span className="hidden md:block w-px h-6" style={{ background: 'var(--ll-border)' }} />

      <span className="text-[13px]" style={{ color: 'var(--ll-ink-light)' }}>
        🇬🇧&nbsp;&nbsp;{t('socialBar.uk', 'Built for UK private practice')}
      </span>

      <span className="hidden md:block w-px h-6" style={{ background: 'var(--ll-border)' }} />

      <span className="text-[13px]" style={{ color: 'var(--ll-ink-light)' }}>
        🔒&nbsp;&nbsp;{t('socialBar.gdpr', 'GDPR compliant · Encrypted data')}
      </span>

      <span className="hidden md:block w-px h-6" style={{ background: 'var(--ll-border)' }} />

      <span className="text-[13px]" style={{ color: 'var(--ll-ink-light)' }}>
        ✦&nbsp;&nbsp;{t('socialBar.freeAccess', 'Free during early access')}
      </span>
    </div>
  );
}
