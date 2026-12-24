import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Lock, Globe } from 'lucide-react';
import { useSay } from '@/i18n/plain';

export function Footer() {
  const say = useSay();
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
              Thera<span className="text-primary">{say('link')}</span>
            </div>
            <p className="font-sans text-sm text-muted-foreground">
              {t('footer.brandTagline', 'Small steps for steadier days')}
            </p>
          </div>

          {/* For Clients */}
          <div>
            <div className={labelClass}>{t('footer.colClients', 'For Clients')}</div>
            <ul className="space-y-3">
              <li>
                <Link to="/mental-health-app" className={linkClass}>
                  {t('footer.linkMentalHealthApp', 'About the app')}
                </Link>
              </li>
              <li>
                <Link to="/mental-health" className={linkClass}>
                  {t('footer.linkMentalHealthGuides', 'Mental health guides')}
                </Link>
              </li>
              <li>
                <Link to="/#how-it-works" className={linkClass}>
                  {t('footer.linkHowItWorks', 'How it works')}
                </Link>
              </li>
              <li>
                <Link to="/guide" className={linkClass}>
                  {t('footer.linkGuide', 'User guide')}
                </Link>
              </li>
              <li>
                <Link to="/onboarding" className={linkClass}>
                  {t('footer.linkGetStarted', 'Get started')}
                </Link>
              </li>
              <li>
                <Link to="/get-help" className={linkClass}>
                  {t('footer.linkGetHelp', 'Crisis support')}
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
                  {t('footer.linkTherapistPage', 'Become a therapist')}
                </Link>
              </li>
              <li>
                <Link to="/become-therapist#how-it-works" className={linkClass}>
                  {t('footer.linkTherapistHowItWorks', 'How it works')}
                </Link>
              </li>
              <li>
                <Link to="/become-therapist#pricing" className={linkClass}>
                  {t('footer.linkTherapistPricing', 'Pricing')}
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
                  {t('footer.linkTrustCentre', 'Trust Centre')}
                </Link>
              </li>
              <li>
                <Link to="/official-theralink" className={linkClass}>
                  {t('footer.linkOfficialTheralink', 'Official Theralink')}
                </Link>
              </li>
              <li>
                <Link to="/security-privacy" className={linkClass}>
                  {t('footer.linkSecurityPrivacy', 'Security & Privacy')}
                </Link>
              </li>
              <li>
                <Link to="/clinical-evidence" className={linkClass}>
                  {t('footer.linkClinicalEvidence', 'Clinical Evidence')}
                </Link>
              </li>
              <li>
                <Link to="/ai-transparency" className={linkClass}>
                  {t('footer.linkAiTransparency', 'AI Transparency')}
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
                  {t('footer.linkDpia', 'DPIA')}
                </Link>
              </li>
              <li>
                <Link to="/security/incident-response" className={linkClass}>
                  {t('footer.linkIncidentResponse', 'Incident Response')}
                </Link>
              </li>
            </ul>

          </div>
        </div>

        {/* Divider */}
        <div className="w-full h-px mb-8 bg-card-border" />

        {/* Bottom row */}
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="font-sans text-[13px] text-muted-foreground">© {year} Theralink</p>
          <div className="flex items-center justify-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill border border-card-border text-muted-foreground text-[13px] font-sans">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" /> {t('footer.badgeGdpr', 'GDPR')}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill border border-card-border text-muted-foreground text-[13px] font-sans">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" /> {t('footer.badgeUk', 'UK')}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
