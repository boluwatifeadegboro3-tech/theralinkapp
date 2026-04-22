import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function Footer() {
  const { t } = useTranslation('common');
  const year = new Date().getFullYear();

  const linkClass = 'text-[15px] transition-colors hover:text-[var(--ll-sage)]';
  const labelStyle: React.CSSProperties = {
    color: 'var(--ll-sage)',
    fontSize: '12px',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    fontWeight: 600,
  };
  const linkStyle: React.CSSProperties = { color: 'rgba(247,244,239,0.8)' };
  const mutedStyle: React.CSSProperties = { color: 'rgba(247,244,239,0.55)' };

  return (
    <footer
      className="mt-auto py-16 px-6 md:px-12"
      style={{ background: 'var(--ll-ink)' }}
    >
      <div className="max-w-[1200px] mx-auto">
        {/* Top: brand + columns */}
        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr_1fr_1fr] gap-12 md:gap-10 mb-12">
          {/* Brand */}
          <div>
            <div
              className="font-display font-semibold leading-none mb-3"
              style={{ fontSize: '32px', color: '#f7f4ef' }}
            >
              Thera<span style={{ color: 'var(--ll-sage)' }}>link</span>
            </div>
            <p style={{ ...mutedStyle, fontSize: '14px' }}>
              {t('footer.brandTagline', 'Support between sessions')}
            </p>
          </div>

          {/* For Clients */}
          <div>
            <div style={labelStyle} className="mb-4">
              {t('footer.colClients', 'For Clients')}
            </div>
            <ul className="space-y-3">
              <li>
                <a href="#how-it-works" className={linkClass} style={linkStyle}>
                  {t('footer.linkHowItWorks', 'How it works')}
                </a>
              </li>
              <li>
                <Link to="/privacy-policy" className={linkClass} style={linkStyle}>
                  {t('footer.linkPrivacy', 'Privacy')}
                </Link>
              </li>
              <li>
                <Link to="/questionnaire" className={linkClass} style={linkStyle}>
                  {t('footer.linkGetStarted', 'Get started')}
                </Link>
              </li>
            </ul>
          </div>

          {/* For Therapists */}
          <div>
            <div style={labelStyle} className="mb-4">
              {t('footer.colTherapists', 'For Therapists')}
            </div>
            <ul className="space-y-3">
              <li>
                <Link to="/become-therapist" className={linkClass} style={linkStyle}>
                  {t('footer.linkTherapistPage', 'Therapist page')}
                </Link>
              </li>
              <li>
                <Link to="/auth" className={linkClass} style={linkStyle}>
                  {t('footer.linkEarlyAccess', 'Early access')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <div style={labelStyle} className="mb-4">
              {t('footer.colLegal', 'Legal')}
            </div>
            <ul className="space-y-3">
              <li>
                <Link to="/privacy-policy" className={linkClass} style={linkStyle}>
                  {t('footer.linkPrivacyPolicy', 'Privacy Policy')}
                </Link>
              </li>
              <li>
                <Link to="/terms" className={linkClass} style={linkStyle}>
                  {t('footer.linkTerms', 'Terms of Use')}
                </Link>
              </li>
              <li>
                <Link to="/dpa" className={linkClass} style={linkStyle}>
                  {t('footer.linkGdpr', 'GDPR Statement')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div
          className="w-full h-px mb-8"
          style={{ background: 'rgba(247,244,239,0.1)' }}
        />

        {/* Bottom row */}
        <div className="flex flex-col items-center gap-4 text-center">
          <p style={{ ...mutedStyle, fontSize: '13px' }}>
            © {year} Theralink ·{' '}
            {t(
              'footer.builtFor',
              'Built for therapists and their clients · United Kingdom',
            )}
          </p>
          <div className="flex items-center justify-center gap-3">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full"
              style={{
                border: '1px solid rgba(247,244,239,0.18)',
                color: 'rgba(247,244,239,0.75)',
                fontSize: '13px',
              }}
            >
              🔒 {t('footer.badgeGdpr', 'GDPR')}
            </span>
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full"
              style={{
                border: '1px solid rgba(247,244,239,0.18)',
                color: 'rgba(247,244,239,0.75)',
                fontSize: '13px',
              }}
            >
              🇬🇧 {t('footer.badgeUk', 'UK')}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
