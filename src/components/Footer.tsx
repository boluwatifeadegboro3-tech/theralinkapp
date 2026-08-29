import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function Footer() {
  const { t } = useTranslation('common');
  const year = new Date().getFullYear();

  const linkClass = 'text-[15px] font-sans text-muted-foreground transition-colors hover:text-primary';
  const labelClass = 'eyebrow mb-4';

  return (
    <footer className="mt-auto py-16 px-6 md:px-12 bg-surface-warm border-t border-card-border">
      <div className="max-w-[1200px] mx-auto">
        {/* Top: brand + columns */}
        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr_1fr_1fr] gap-12 md:gap-10 mb-12">
          {/* Brand */}
          <div>
            <div className="font-display font-normal leading-none mb-3 text-[32px] text-foreground">
              Thera<span className="text-primary">link</span>
            </div>
            <p className="font-sans text-sm text-muted-foreground">
              {t('footer.brandTagline', 'Support between sessions')}
            </p>
          </div>

          {/* For Clients */}
          <div>
            <div className={labelClass}>{t('footer.colClients', 'For Clients')}</div>
            <ul className="space-y-3">
              <li>
                <a href="#how-it-works" className={linkClass}>
                  {t('footer.linkHowItWorks', 'How it works')}
                </a>
              </li>
              <li>
                <Link to="/privacy-policy" className={linkClass}>
                  {t('footer.linkPrivacy', 'Privacy')}
                </Link>
              </li>
              <li>
                <Link to="/questionnaire" className={linkClass}>
                  {t('footer.linkGetStarted', 'Get started')}
                </Link>
              </li>
            </ul>
          </div>

          {/* For Therapists */}
          <div>
            <div className={labelClass}>{t('footer.colTherapists', 'For Therapists')}</div>
            <ul className="space-y-3">
              <li>
                <Link to="/become-therapist" className={linkClass}>
                  {t('footer.linkTherapistPage', 'Therapist page')}
                </Link>
              </li>
              <li>
                <Link to="/auth" className={linkClass}>
                  {t('footer.linkEarlyAccess', 'Early access')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <div className={labelClass}>{t('footer.colLegal', 'Legal')}</div>
            <ul className="space-y-3">
              <li>
                <Link to="/trust" className={linkClass}>
                  Trust Centre
                </Link>
              </li>
              <li>
                <Link to="/official-theralink" className={linkClass}>
                  Official Theralink
                </Link>
              </li>
              <li>
                <Link to="/security-privacy" className={linkClass}>
                  Security &amp; Privacy
                </Link>
              </li>
              <li>
                <Link to="/clinical-evidence" className={linkClass}>
                  Clinical Evidence
                </Link>
              </li>
              <li>
                <Link to="/ai-transparency" className={linkClass}>
                  AI Transparency
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className={linkClass}>
                  {t('footer.linkPrivacyPolicy', 'Privacy Policy')}
                </Link>
              </li>
              <li>
                <Link to="/dpa" className={linkClass}>
                  {t('footer.linkGdpr', 'GDPR Statement')}
                </Link>
              </li>
              <li>
                <Link to="/terms" className={linkClass}>
                  {t('footer.linkTerms', 'Terms of Use')}
                </Link>
              </li>
              <li>
                <Link to="/dpia" className={linkClass}>
                  DPIA
                </Link>
              </li>
              <li>
                <Link to="/security/incident-response" className={linkClass}>
                  Incident Response
                </Link>
              </li>
            </ul>

          </div>
        </div>

        {/* Divider */}
        <div className="w-full h-px mb-8 bg-card-border" />

        {/* Bottom row */}
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="font-sans text-[13px] text-muted-foreground">
            © {year} Theralink ·{' '}
            {t('footer.builtFor', 'Built for therapists and their clients · United Kingdom')}
          </p>
          <div className="flex items-center justify-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill border-[1.5px] border-card-border text-muted-foreground text-[13px] font-sans">
              🔒 {t('footer.badgeGdpr', 'GDPR')}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill border-[1.5px] border-card-border text-muted-foreground text-[13px] font-sans">
              🇬🇧 {t('footer.badgeUk', 'UK')}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
