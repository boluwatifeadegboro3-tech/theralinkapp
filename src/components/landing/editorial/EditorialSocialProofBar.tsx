import { useTranslation } from 'react-i18next';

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
      <span className="text-[13px]" style={{ color: 'var(--ll-ink-light)' }}>
        {t('socialBar.uk', 'Built for private practice worldwide')}
      </span>

      <span className="hidden md:block w-px h-6" style={{ background: 'var(--ll-border)' }} />

      <span className="text-[13px]" style={{ color: 'var(--ll-ink-light)' }}>
        🔒&nbsp;&nbsp;{t('socialBar.gdpr', 'GDPR compliant · Encrypted data')}
      </span>

      <span className="hidden md:block w-px h-6" style={{ background: 'var(--ll-border)' }} />

      <span className="text-[13px]" style={{ color: 'var(--ll-ink-light)' }}>
        {t('socialBar.private', 'Private by default · You choose what is shared')}
      </span>
    </div>
  );
}
