import { LegalPage } from '@/components/legal/LegalPage';
import { Link } from 'react-router-dom';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useTranslation, Trans } from 'react-i18next';

const OFFICIAL_DOMAIN = 'theralinkapp.me';
const OFFICIAL_EMAILS = ['info@theralinkapp.me'];

export default function OfficialTheralink() {
  const { t } = useTranslation('support');
  usePageMeta({ title: t('officialPage.heading'), description: t('officialPage.pageDescription') });

  return (
    <LegalPage back="/trust" title={t('officialPage.heading')} intro={t('officialPage.intro')}>
        <section className="space-y-3">
          <h2>{t('officialPage.officialDomainTitle')}</h2>
          <p>
            <Trans
              i18nKey="officialPage.officialDomainBody"
              t={t}
              values={{ domain: OFFICIAL_DOMAIN }}
              components={{ 1: <strong className="text-foreground" />, 3: <span className="text-foreground" /> }}
            />
          </p>
        </section>

        <section className="space-y-3">
          <h2>{t('officialPage.confirmedEmailsTitle')}</h2>
          <ul>
            {OFFICIAL_EMAILS.map((email) => (
              <li key={email}>
                <a className="font-semibold text-forest hover:underline" href={`mailto:${email}`}>
                  {email}
                </a>
              </li>
            ))}
          </ul>
          <p>
            <Trans
              i18nKey="officialPage.notFromUs"
              t={t}
              values={{ domain: OFFICIAL_DOMAIN }}
              components={{ 1: <strong className="text-foreground" /> }}
            />
          </p>
        </section>

        <section className="space-y-3">
          <h2>{t('officialPage.neverAskTitle')}</h2>
          <p>
            <Trans
              i18nKey="officialPage.neverAskBody"
              t={t}
              values={{ email: OFFICIAL_EMAILS[0] }}
              components={{ 1: <a className="font-semibold text-forest hover:underline" href={`mailto:${OFFICIAL_EMAILS[0]}`} /> }}
            />
          </p>
        </section>

        <section className="space-y-3">
          <h2>{t('officialPage.beforeSharingTitle')}</h2>
          <p>
            {t('officialPage.beforeSharingBody')}
          </p>
        </section>

        <p>
          {t('officialPage.footerDisclaimer')}{' '}
          <Link to="/get-help" className="underline">
            {t('officialPage.findCrisisSupport')}
          </Link>
          .
        </p>
    </LegalPage>
  );
}
