import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const LINK = 'inline-flex min-h-10 items-center text-[15px] text-muted-foreground transition-colors hover:text-primary';

function Column({ title, links, wide }: { title: string; links: [to: string, label: string][]; wide?: boolean }) {
  return (
    <div className={wide ? 'col-span-2 border-t border-card-border pt-6 md:col-span-1 md:border-0 md:pt-0' : ''}>
      <h2 className="mb-1.5 font-sans text-[14.5px] font-semibold tracking-normal text-foreground">{title}</h2>
      <ul className={wide ? 'grid grid-cols-2 gap-x-5 md:grid-cols-1' : ''}>
        {links.map(([to, label]) => <li key={to}><Link to={to} className={LINK}>{label}</Link></li>)}
      </ul>
    </div>
  );
}

/** Every other policy lives in the Trust Centre's list of documents, one tap from "All legal pages". */
export function Footer() {
  const { t } = useTranslation('common');

  return (
    <footer className="mt-auto border-t border-card-border bg-surface-warm px-5 py-11 font-sans md:px-12 md:py-16">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-10">
          <div className="col-span-2 md:col-span-1">
            <p className="font-display text-[28px] leading-none text-foreground md:text-[32px]">Thera<span className="text-primary">link</span></p>
            <p className="mt-2.5 text-[15px] text-muted-foreground">{t('footer.brandTagline', 'Small steps for steadier days')}</p>
          </div>
          <Column title={t('footer.colClients', 'For Clients')} links={[
            ['/mental-health-app', t('footer.linkMentalHealthApp', 'About the app')],
            ['/mental-health', t('footer.linkMentalHealthGuides', 'Mental health guides')],
            ['/guide', t('footer.linkGuide', 'User guide')],
            ['/get-help', t('footer.linkGetHelp', 'Crisis support')],
          ]} />
          <Column title={t('footer.colTherapists', 'For Therapists')} links={[
            ['/become-therapist', t('footer.linkTherapistPage', 'Become a therapist')],
            ['/become-therapist#how-it-works', t('footer.linkTherapistHowItWorks', 'How it works')],
            ['/become-therapist#pricing', t('footer.linkTherapistPricing', 'Pricing')],
          ]} />
          <Column wide title={t('footer.colLegal', 'Legal')} links={[
            ['/trust', t('footer.linkTrustCentre', 'Trust Centre')],
            ['/privacy-policy', t('footer.linkPrivacyPolicy', 'Privacy Policy')],
            ['/terms', t('footer.linkTerms', 'Terms of Use')],
            ['/trust#trust-docs', t('footer.linkAllLegal', 'All legal pages')],
          ]} />
        </div>
        <p className="mt-7 border-t border-card-border pt-5 text-[14px] text-muted-foreground md:mt-10">© {new Date().getFullYear()} Theralink</p>
      </div>
    </footer>
  );
}
