import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { useTranslation, Trans } from 'react-i18next';
import { ShieldCheck, Globe, Mail, AlertTriangle } from 'lucide-react';

const OFFICIAL_DOMAIN = 'theralinkapp.me';
const OFFICIAL_EMAILS = ['info@theralinkapp.me'];

export default function OfficialTheralink() {
  const { t } = useTranslation('support');
  useEffect(() => {
    document.title = t('officialPage.pageTitle');
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        'content',
        t('officialPage.pageDescription'),
      );
    }
  }, [t]);

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-2xl px-6 py-16">
        <Link to="/trust" className="text-sm text-muted-foreground hover:underline">
          {t('officialPage.trustCentre')}
        </Link>

        <h1 className="mt-6 font-display text-3xl text-foreground">{t('officialPage.heading')}</h1>
        <p className="mt-4 text-muted-foreground leading-relaxed">
          {t('officialPage.intro')}
        </p>

        <section className="mt-10 rounded-xl border border-border p-6">
          <h2 className="flex items-center gap-2 text-base font-medium text-foreground">
            <Globe className="h-4 w-4" aria-hidden="true" /> {t('officialPage.officialDomainTitle')}
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            <Trans
              i18nKey="officialPage.officialDomainBody"
              t={t}
              values={{ domain: OFFICIAL_DOMAIN }}
              components={{ 1: <strong className="text-foreground" />, 3: <span className="text-foreground" /> }}
            />
          </p>
        </section>

        <section className="mt-6 rounded-xl border border-border p-6">
          <h2 className="flex items-center gap-2 text-base font-medium text-foreground">
            <Mail className="h-4 w-4" aria-hidden="true" /> {t('officialPage.confirmedEmailsTitle')}
          </h2>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
            {OFFICIAL_EMAILS.map((email) => (
              <li key={email}>
                <a className="text-foreground hover:underline" href={`mailto:${email}`}>
                  {email}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">
            <Trans
              i18nKey="officialPage.notFromUs"
              t={t}
              values={{ domain: OFFICIAL_DOMAIN }}
              components={{ 1: <strong className="text-foreground" /> }}
            />
          </p>
        </section>

        <section className="mt-6 rounded-xl border border-border p-6">
          <h2 className="flex items-center gap-2 text-base font-medium text-foreground">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" /> {t('officialPage.neverAskTitle')}
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            <Trans
              i18nKey="officialPage.neverAskBody"
              t={t}
              values={{ email: OFFICIAL_EMAILS[0] }}
              components={{ 1: <a className="text-foreground hover:underline" href={`mailto:${OFFICIAL_EMAILS[0]}`} /> }}
            />
          </p>
        </section>

        <section className="mt-6 rounded-xl border border-border p-6">
          <h2 className="flex items-center gap-2 text-base font-medium text-foreground">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" /> {t('officialPage.beforeSharingTitle')}
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            {t('officialPage.beforeSharingBody')}
          </p>
        </section>

        <p className="mt-10 text-xs text-muted-foreground">
          {t('officialPage.footerDisclaimer')}{' '}
          <Link to="/get-help" className="underline">
            {t('officialPage.findCrisisSupport')}
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
